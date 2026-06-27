$ErrorActionPreference = 'Stop'

$desktop = Join-Path $env:USERPROFILE 'Desktop'
$rootDir = Get-ChildItem -LiteralPath $desktop -Directory |
  Where-Object { Test-Path -LiteralPath (Join-Path $_.FullName 'Template\Prosvic') } |
  Select-Object -First 1
if (-not $rootDir) { throw 'Thai documents workspace not found on Desktop.' }

$shipmentRoot = Join-Path $rootDir.FullName 'Shipments\LCC\Prosvic'
$shipmentDir = Get-ChildItem -LiteralPath $shipmentRoot -Directory |
  Where-Object { $_.Name -like 'TDHLCC26333*' } |
  Select-Object -First 1
if (-not $shipmentDir) { throw 'Shipment folder TDHLCC26333 not found.' }

$stageName = -join ([char[]](0x5F85, 0x68C0, 0x67E5))
$stageDir = Join-Path (Join-Path $shipmentDir.FullName 'Output') $stageName
$workbookPath = Join-Path $stageDir 'CIPL TDHLCC26333 staging.xls'
if (-not (Test-Path -LiteralPath $workbookPath)) { throw "Staging workbook not found: $workbookPath" }

$previewDir = Join-Path $stageDir 'preview_jpg'
New-Item -ItemType Directory -Force -Path $previewDir | Out-Null
Get-ChildItem -LiteralPath $previewDir -File | Remove-Item -Force

$excel = New-Object -ComObject Excel.Application
$excel.Visible = $false
$excel.DisplayAlerts = $false

try {
  $wb = $excel.Workbooks.Open($workbookPath)
  $sheets = @('CI', 'PL1', 'PL2', 'PL3', 'PL4', 'PL5')
  foreach ($sheetName in $sheets) {
    $ws = $wb.Worksheets.Item($sheetName)
    $ws.Activate() | Out-Null
    $pdfPath = Join-Path $previewDir "$sheetName.pdf"
    $ws.ExportAsFixedFormat(0, $pdfPath, 0, $true, $false)
  }
  $wb.Close($false)
  Write-Output $previewDir
}
finally {
  try { if ($wb) { $wb.Close($false) } } catch {}
  $excel.Quit()
  [System.Runtime.InteropServices.Marshal]::ReleaseComObject($excel) | Out-Null
}
