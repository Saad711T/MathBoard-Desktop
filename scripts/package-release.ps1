$root = [System.IO.Path]::GetFullPath((Join-Path $PSScriptRoot '..'))
$output = Join-Path $root 'dist/1.1.0'
New-Item -ItemType Directory -Force -Path $output | Out-Null
$artifacts = @('MathBoard-Studio-1.1.0-x64.exe','MathBoard-Studio-1.1.0-arm64.exe','MathBoard-Studio-1.1.0-x64-Setup.exe')
foreach ($artifact in $artifacts) {
  $source = Join-Path $root "release/$artifact"
  if (-not (Test-Path -LiteralPath $source)) { throw "Missing release artifact: $artifact" }
  Copy-Item -LiteralPath $source -Destination (Join-Path $output $artifact) -Force
}
Compress-Archive -Path (Join-Path $root 'website/*') -DestinationPath (Join-Path $output 'MathBoard-Studio-Website.zip') -Force
Copy-Item -LiteralPath (Join-Path $root 'PUBLISHING.md') -Destination $output -Force
Copy-Item -LiteralPath (Join-Path $root 'website/PRIVACY.md') -Destination $output -Force
Copy-Item -LiteralPath (Join-Path $root 'VERIFICATION.md') -Destination $output -Force
Copy-Item -LiteralPath (Join-Path $root 'START-HERE-ar.md') -Destination $output -Force
$lines = Get-ChildItem -LiteralPath $output -File | Where-Object Name -ne 'SHA256SUMS.txt' | ForEach-Object {
  $hash = Get-FileHash -LiteralPath $_.FullName -Algorithm SHA256
  "$($hash.Hash.ToLowerInvariant())  $($_.Name)"
}
[System.IO.File]::WriteAllLines((Join-Path $output 'SHA256SUMS.txt'), [string[]]$lines)
Get-ChildItem -LiteralPath $output | Select-Object Name, Length
