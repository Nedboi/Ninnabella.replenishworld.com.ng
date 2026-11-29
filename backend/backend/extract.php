<?php
$zip = __DIR__ . '/vendor/composer/tmp-ee488199ed5f7aa1e9320c81d959610f.zip';
$dest = __DIR__ . '/composer_extract';
if (is_dir($dest)) {
    exec('rmdir /s /q ' . escapeshellarg($dest));
}
exec('mkdir ' . escapeshellarg($dest));
if (class_exists('ZipArchive')) {
    $zipFile = new ZipArchive();
    if ($zipFile->open($zip) === true) {
        $zipFile->extractTo($dest);
        $zipFile->close();
        echo "Extracted successfully\n";
    } else {
        echo "Failed to open zip\n";
    }
} else {
    echo "ZipArchive class not available\n";
}
echo "DONE\n";
