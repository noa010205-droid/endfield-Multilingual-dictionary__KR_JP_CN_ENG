$ErrorActionPreference = 'Stop'
$root = (Resolve-Path (Join-Path $PSScriptRoot '..')).Path
$outDir = Join-Path $root 'outputs'
$archivePath = [IO.Path]::GetFullPath((Join-Path $outDir 'Endfield-Dictionary-Recipes-Weapons.zip'))
if (-not $archivePath.StartsWith($root + [IO.Path]::DirectorySeparatorChar, [StringComparison]::OrdinalIgnoreCase)) {
  throw 'Archive target resolved outside the project directory.'
}
New-Item -ItemType Directory -Path $outDir -Force | Out-Null
if (Test-Path -LiteralPath $archivePath) { Remove-Item -LiteralPath $archivePath -Force }
Add-Type -AssemblyName System.IO.Compression.FileSystem
$include = @('web', 'scripts', '.github', 'dictionary.tsv', 'Endfield_KO_JA_EN.md', 'README.md', 'SOURCES.md', 'PROGRESS.md', 'package.json')
$files = foreach ($item in $include) {
  $path = Join-Path $root $item
  if (-not (Test-Path -LiteralPath $path)) { throw "Required release path is missing: $item" }
  $entry = Get-Item -LiteralPath $path -Force
  if ($entry.PSIsContainer) { Get-ChildItem -LiteralPath $path -File -Recurse -Force }
  else { $entry }
}
$archive = [IO.Compression.ZipFile]::Open($archivePath, [IO.Compression.ZipArchiveMode]::Create)
try {
  foreach ($file in $files) {
    $relative = [IO.Path]::GetRelativePath($root, $file.FullName).Replace('\', '/')
    [IO.Compression.ZipFileExtensions]::CreateEntryFromFile($archive, $file.FullName, $relative, [IO.Compression.CompressionLevel]::Optimal) | Out-Null
  }
} finally { $archive.Dispose() }
$zip = [IO.Compression.ZipFile]::OpenRead($archivePath)
try { [PSCustomObject]@{ Path = $archivePath; FileCount = $zip.Entries.Count; Bytes = (Get-Item -LiteralPath $archivePath).Length } }
finally { $zip.Dispose() }
