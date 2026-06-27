$ErrorActionPreference = 'Stop'

$desktop = Join-Path $env:USERPROFILE 'Desktop'
$rootDir = Get-ChildItem -LiteralPath $desktop -Directory |
  Where-Object { Test-Path -LiteralPath (Join-Path $_.FullName 'Template\Prosvic') } |
  Select-Object -First 1
$shipmentDir = Get-ChildItem -LiteralPath (Join-Path $rootDir.FullName 'Shipments\LCC\Prosvic') -Directory |
  Where-Object { $_.Name -like 'TDHLCC26329*' } |
  Select-Object -First 1
$stageName = -join ([char[]](0x5F85, 0x68C0, 0x67E5))
$path = Join-Path (Join-Path (Join-Path $shipmentDir.FullName 'Output') $stageName) 'CIPL TDHLCC26329 staging.xls'

$excel = New-Object -ComObject Excel.Application
$excel.Visible = $false
$excel.DisplayAlerts = $false
try {
  $wb = $excel.Workbooks.Open($path, $null, $true)
  Write-Output ('FILE=' + $path)
  Write-Output 'SHEETS'
  foreach ($ws in $wb.Worksheets) {
    $state = switch ([int]$ws.Visible) {
      -1 { 'visible' }
      0 { 'hidden' }
      2 { 'very_hidden' }
      default { [string]$ws.Visible }
    }
    Write-Output ("{0}={1}" -f $ws.Name, $state)
  }
  $ci = $wb.Worksheets.Item('CI')
  Write-Output 'CI'
  foreach ($addr in @('H13','M7','F41','H41','K41','H44','N41','N44')) {
    Write-Output ($addr + '=' + $ci.Range($addr).Text)
  }
  foreach ($r in @(27,29,31,33,35)) {
    Write-Output ('R' + $r + '=PO ' + $ci.Cells.Item($r,1).Text + '|Part ' + $ci.Cells.Item($r,2).Text + '|Cases ' + $ci.Cells.Item($r,7).Text + '|NWkg ' + $ci.Cells.Item($r+1,8).Text + '|LME ' + $ci.Cells.Item($r,11).Text + '|FAB ' + $ci.Cells.Item($r,12).Text + '|Amount ' + $ci.Cells.Item($r,13).Text)
  }
  Write-Output 'PL'
  for ($i = 1; $i -le 5; $i++) {
    $pl = $wb.Worksheets.Item('PL' + $i)
    $used = $pl.UsedRange
    $container = ''
    $outLine = ''
    $total = ''
    for ($r = 1; $r -le [Math]::Min(80, $used.Rows.Count); $r++) {
      for ($c = 1; $c -le [Math]::Min(12, $used.Columns.Count); $c++) {
        $txt = [string]$used.Cells.Item($r,$c).Text
        if ($txt -eq 'Container No.:') { $container = [string]$used.Cells.Item($r,$c+1).Text }
        if ($txt -like '*OUT *') { $outLine = $txt }
        if ($txt -like '*TOTAL IN ALL*') {
          $total = 'R' + $r + '|cases=' + $used.Cells.Item($r,4).Text + '|nw=' + $used.Cells.Item($r,6).Text + '|gw=' + $used.Cells.Item($r,8).Text
        }
      }
    }
    Write-Output ('PL' + $i + '=INV ' + $pl.Range('H4').Text + '|DATE ' + $pl.Range('H5').Text + '|PO ' + $pl.Range('H6').Text + '|DESC_HEAD ' + $pl.Range('B16').Text + '|DESC_ITEM ' + $pl.Range('B17').Text + '|TOTAL ' + $total + '|CONTAINER [' + $container + ']|OUT [' + $outLine + ']')
  }
  $wb.Close($false)
}
finally {
  try { if ($wb) { $wb.Close($false) } } catch {}
  $excel.Quit()
  [System.Runtime.InteropServices.Marshal]::ReleaseComObject($excel) | Out-Null
}
