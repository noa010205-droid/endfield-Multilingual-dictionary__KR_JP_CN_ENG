$ErrorActionPreference = 'Stop'
$root = (Resolve-Path (Join-Path $PSScriptRoot '..')).Path
$path = Join-Path $root 'outputs\Endfield-Dictionary-Recipes-Weapons.zip'
if (-not (Test-Path -LiteralPath $path)) { throw 'Release ZIP was not created.' }
Add-Type -AssemblyName System.IO.Compression.FileSystem
$zip = [IO.Compression.ZipFile]::OpenRead($path)
try {
  $names = @($zip.Entries | ForEach-Object FullName)
  $required = @('web/index.html','web/.nojekyll','web/sw.js','web/manifest.webmanifest','.github/workflows/pages.yml','web/data/dictionary.json','scripts/validate-data.mjs','scripts/add-wiki-catalog.mjs','scripts/add-client-items.mjs','scripts/client-items.json','scripts/package-release.ps1','PROGRESS.md')
  $missing = @($required | Where-Object { $_ -notin $names })
  if ($missing.Count) { throw ('ZIP is missing: ' + ($missing -join ', ')) }
  $entry = $zip.GetEntry('web/data/dictionary.json')
  $reader = [IO.StreamReader]::new($entry.Open())
  try { $data = ConvertFrom-Json -InputObject $reader.ReadToEnd() } finally { $reader.Dispose() }
  $count = @($data).Count
  $versionReader = [IO.StreamReader]::new($zip.GetEntry("web/data/version.json").Open())
  try { $version = ConvertFrom-Json -InputObject $versionReader.ReadToEnd() } finally { $versionReader.Dispose() }
  if ($count -ne $version.count -or $version.clientItemIds -ne 2348) { throw "Release count or client coverage mismatch: $count" }
  Write-Output "PASS: ZIP contains $($zip.Entries.Count) files; dictionary has $count entries; size $((Get-Item -LiteralPath $path).Length) bytes."
} finally { $zip.Dispose() }
