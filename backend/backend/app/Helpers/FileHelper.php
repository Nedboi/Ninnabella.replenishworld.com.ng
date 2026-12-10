<?php
declare(strict_types=1);

namespace App\Helpers;

use App\Models\Gallery;
use App\Models\Settings;
use Illuminate\Http\UploadedFile;
use Str;
use Throwable;

class FileHelper
{
    public const imageExtensions = [
        'png',
        'jpg',
        'jpeg',
        'webp',
        'svg',
        'jfif',
        'avif',
        'gif',
    ];

    /**
     * Upload file function
     * @param UploadedFile $file
     * @param string $path
     * @return array
     */
    public static function uploadFile(UploadedFile $file, string $path): array
    {
        try {
            $isAws = Settings::where('key', 'aws')->first();

            $options = [];

            if (data_get($isAws, 'value')) {
                $options = ['disk' => 's3'];
            }

            $id   = auth('sanctum')->id() ?? '0001';
            $uuid = Str::uuid();
            $ext  = $file->getClientOriginalExtension();
            $dir  = $ext;

            if (in_array($file->getClientOriginalExtension(), self::imageExtensions)) {

                $dir  = 'images';

                $ext = strtolower(
                    preg_replace('#.+\.([a-z]+)$#i', '$1',
                        str_replace(self::imageExtensions, '.webp', $file->getClientOriginalName())
                    )
                );

            }

            $fileName = "$id-$uuid.$ext";

            $url = $file->storeAs("public/$dir/$path", $fileName, $options);

            // Transcode phone videos (.mov/.avi/.mkv/...) to browser-playable
            // .mp4 (H.264+AAC) when ffmpeg is available. Browsers cannot decode
            // MOV/AVI/MKV containers (except Safari for .mov), so story videos
            // recorded on phones would otherwise render blank. Best-effort:
            // any failure keeps the original file untouched.
            $convertible = ['mov', 'avi', 'mkv', 'mpg', 'mpeg', '3gp', 'm4v'];
            if (in_array(strtolower($ext), $convertible) && !data_get($isAws, 'value')) {
                try {
                    $inputPath  = storage_path('app/' . $url);
                    $outputName = pathinfo($fileName, PATHINFO_FILENAME) . '.mp4';
                    $outputDir  = dirname($inputPath);
                    $outputPath = $outputDir . DIRECTORY_SEPARATOR . $outputName;

                    $ffmpeg = null;
                    if (function_exists('shell_exec')) {
                        $candidate = trim((string) shell_exec(PHP_OS_FAMILY === 'Windows' ? 'where ffmpeg 2>nul' : 'command -v ffmpeg 2>/dev/null'));
                        if ($candidate !== '') {
                            $ffmpeg = strtok($candidate, "\r\n");
                        }
                    }

                    if ($ffmpeg && file_exists($inputPath)) {
                        $cmd = sprintf(
                            '%s -y -i %s -c:v libx264 -preset veryfast -crf 23 -c:a aac -movflags +faststart %s 2>&1',
                            escapeshellarg($ffmpeg),
                            escapeshellarg($inputPath),
                            escapeshellarg($outputPath)
                        );
                        shell_exec($cmd);

                        if (file_exists($outputPath) && filesize($outputPath) > 0) {
                            $url = 'public/' . $dir . '/' . $path . '/' . $outputName;
                        }
                    }
                } catch (Throwable) {
                    // Keep the original file/URL on any conversion failure.
                }
            }

            return [
                'status' => true,
                'code'   => ResponseError::NO_ERROR,
                'data'   => config('app.img_host') . (!data_get($isAws, 'value') ? str_replace('public/', 'storage/', $url) : $url)
            ];
        } catch (Throwable $e) {

            $message = $e->getMessage();

            if ($message === "Class \"finfo\" not found") {
                $message = 'You need on php file info extension';
            }

            return [
                'status'  => false,
                'code'    => ResponseError::ERROR_400,
                'message' => $message
            ];
        }
    }

    /**
     * Delete file function
     * @param $path
     * @return mixed
     */
    public static function deleteFile($path): mixed
    {
        return Gallery::where('path', $path)->delete();
    }

}
