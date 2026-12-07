$ErrorActionPreference = 'Stop'
$root = (Resolve-Path (Join-Path $PSScriptRoot '..')).Path
$path = Join-Path $root 'outputs\Endfield-Dictionary-GitHub-Pages.zip'
if (-not (Test-Path -LiteralPath $path)) { throw 'Release ZIP was not created.' }
Add-Type -AssemblyName System.IO.Compression.FileSystem
$zip = [IO.Compression.ZipFile]::OpenRead($path)
try {
  $names = @($zip.Entries | ForEach-Object FullName)
  $required = @('web/index.html','web/.nojekyll','web/sw.js','web/manifest.webmanifest','.github/workflows/pages.yml','web/data/dictionary.json','scripts/validate-data.mjs','scripts/add-wiki-catalog.mjs','scripts/package-release.ps1','PROGRESS.md')
  $missing = @($required | Where-Object { $_ -notin $names })
  if ($missing.Count) { throw ('ZIP is missing: ' + ($missing -join ', ')) }
  $entry = $zip.GetEntry('web/data/dictionary.json')
  $reader = [IO.StreamReader]::new($entry.Open())
  try { $data = ConvertFrom-Json -InputObject $reader.ReadToEnd() } finally { $reader.Dispose() }
  $count = @($data).Count
  if ($count -ne 303) { throw "Expected 303 entries inside release ZIP; found $count." }
  Write-Output "PASS: ZIP contains $($zip.Entries.Count) files; dictionary has $count entries; size $((Get-Item -LiteralPath $path).Length) bytes."
} finally { $zip.Dispose() }
