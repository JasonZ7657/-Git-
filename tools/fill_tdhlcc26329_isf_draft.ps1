$ErrorActionPreference = 'Stop'

$desktop = Join-Path $env:USERPROFILE 'Desktop'
$rootDir = Get-ChildItem -LiteralPath $desktop -Directory |
  Where-Object { Test-Path -LiteralPath (Join-Path $_.FullName 'Template\Prosvic') } |
  Select-Object -First 1
if (-not $rootDir) { throw 'Thai documents workspace not found on Desktop.' }

$templateDir = Join-Path $rootDir.FullName 'Template\Prosvic'
$templateFile = Get-ChildItem -LiteralPath $templateDir -File -Filter '*.xls' |
  Sort-Object LastWriteTime -Descending |
  Select-Object -First 1
if (-not $templateFile) { throw "Template not found in: $templateDir" }

$shipmentDir = Get-ChildItem -LiteralPath (Join-Path $rootDir.FullName 'Shipments\LCC\Prosvic') -Directory |
  Where-Object { $_.Name -like 'TDHLCC26329*' } |
  Select-Object -First 1
if (-not $shipmentDir) { throw 'Shipment folder TDHLCC26329 not found.' }

$stageName = -join ([char[]](0x5F85, 0x68C0, 0x67E5))
$stageDir = Join-Path (Join-Path $shipmentDir.FullName 'Output') $stageName
New-Item -ItemType Directory -Force -Path $stageDir | Out-Null
$outPath = Join-Path $stageDir 'ISF TDHLCC26329 staging.xls'
Copy-Item -LiteralPath $templateFile.FullName -Destination $outPath -Force

$excel = New-Object -ComObject Excel.Application
$excel.Visible = $false
$excel.DisplayAlerts = $false

try {
  $wb = $excel.Workbooks.Open($outPath)
  $isf = $wb.Worksheets.Item('ISF')

  $isf.Range('C6').Value2 = 'HDMUBKKM74722800'
  $isf.Range('C7').Value2 = 'TH26E1163'
  $isf.Range('C8').Value2 = [datetime]'2026-07-04'
  $isf.Range('I8').Value2 = [datetime]'2026-08-13'
  $isf.Range('C43').Value2 = 'ALUMINIUM FOIL'
  $isf.Range('G43').Value2 = '760719'

  $poRows = @(45, 46, 47, 48, 49)
  $pos = @('4501454043', '4501454045', '4501454046', '4501454047', '4501454048')
  for ($i = 0; $i -lt $poRows.Count; $i++) {
    $isf.Range('C' + $poRows[$i]).Value2 = $pos[$i]
  }
  foreach ($r in 50..51) {
    try { $isf.Range('C' + $r).MergeArea.ClearContents() | Out-Null } catch {}
  }

  foreach ($ws in @($wb.Worksheets)) {
    if ($ws.Name -ne 'ISF') {
      try { $ws.Delete() } catch {}
    }
  }
  $isf.Visible = -1

  $excel.CalculateFullRebuild()
  $wb.Save()
  $wb.Close($true)
  Write-Output "created $outPath"
}
finally {
  try { if ($wb) { $wb.Close($true) } } catch {}
  $excel.Quit()
  [System.Runtime.InteropServices.Marshal]::ReleaseComObject($excel) | Out-Null
}
