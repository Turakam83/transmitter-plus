param([switch]$Draft)
$ErrorActionPreference = 'Stop'
Push-Location (Split-Path $PSScriptRoot -Parent)
try {
    $version = (Get-Content extension/manifest.json -Raw -Encoding UTF8 | ConvertFrom-Json).version
    $archive = "Transmitter-Plus-$version.zip"
    if ($Draft) {
        $revision = git rev-parse HEAD
        if ($LASTEXITCODE -ne 0) { throw 'Git revision unavailable' }
        $changes = git status --porcelain -- extension scripts releases
        if ($LASTEXITCODE -ne 0 -or $changes) { throw 'Check the working tree' }
    }
    Add-Type -AssemblyName System.IO.Compression.FileSystem
    [System.IO.Compression.ZipFile]::CreateFromDirectory((Resolve-Path extension).Path,(Join-Path (Get-Location) $archive))
    Get-FileHash $archive -Algorithm SHA256
    if ($Draft) {
        gh release create "v$version" $archive --repo Turakam83/transmitter-plus --target $revision --draft --prerelease --title "Transmitter+ $version" --notes-file "releases/v$version.md"
        if ($LASTEXITCODE -ne 0) { throw 'Draft creation failed' }
    }
} finally {
    Pop-Location
}
