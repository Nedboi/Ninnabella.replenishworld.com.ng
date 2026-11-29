$env:COMPOSER_DISABLE_SSL = "1"
cd "c:\xampp\htdocs\nin\backend\backend"
& "C:\xampp\php\php.exe" "C:\ProgramData\ComposerSetup\bin\composer.phar" dump-autoload --no-interaction --no-progress --no-scripts --optimize --no-suggest --no-plugins
exit $LASTEXITCODE