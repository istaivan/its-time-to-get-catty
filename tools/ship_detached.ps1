param(
    [switch]$Resume,
    [switch]$FastBalance,
    [switch]$DryRun
)
$ErrorActionPreference = 'Stop'
if ($Resume -and $FastBalance) {
    throw '--Resume and --FastBalance are mutually exclusive.'
}
$taskRoot = [IO.Path]::GetFullPath((Split-Path -Parent $PSScriptRoot))
$taskPython = 'D:\toolchains\emsdk\python\3.13.3_64bit\python.exe'
if (-not (Test-Path -LiteralPath $taskPython)) { throw 'The registered embedded Python is missing.' }
$taskLogs = Join-Path $PSScriptRoot '_perf'
New-Item -ItemType Directory -Path $taskLogs -Force | Out-Null
$taskArguments = '-u tools/ship_release.py'
if ($Resume) { $taskArguments += ' --resume' }
if ($FastBalance) { $taskArguments += ' --fast-balance' }
if ($DryRun) { $taskArguments += ' --dry-run' }
# Prefer Program Files Node so smoke/electron-builder do not inherit Cursor-agent's node-without-npm.
$env:Path = 'C:\Program Files\nodejs;' + $env:Path

# Dry-run is interactive verification: run in-process so the plan prints to this console.
# Do not spawn a hidden detached owner (and never write a real receipt from dry-run).
if ($DryRun) {
    $dryArgs = @('-u', 'tools/ship_release.py', '--dry-run')
    if ($Resume) { $dryArgs += '--resume' }
    if ($FastBalance) { $dryArgs += '--fast-balance' }
    Write-Output ('SHIP DRY-RUN mode=' + $(if ($FastBalance) { 'fast-balance' } elseif ($Resume) { 'resume' } else { 'full' }))
    & $taskPython @dryArgs
    if ($LASTEXITCODE -ne 0) { throw "ship_release dry-run exited $LASTEXITCODE" }
    Write-Output 'SHIP DRY-RUN OK'
    return
}

$taskProcess = Start-Process -FilePath $taskPython -ArgumentList $taskArguments -WorkingDirectory $taskRoot -WindowStyle Hidden -RedirectStandardOutput (Join-Path $taskLogs 'ship-v555.log') -RedirectStandardError (Join-Path $taskLogs 'ship-v555.err.log') -PassThru
$taskProcess.Id | Set-Content -LiteralPath (Join-Path $taskLogs 'ship-v555.pid')
Write-Output ('SHIP STARTED PID ' + $taskProcess.Id)
Write-Output ('STATUS ' + (Join-Path $taskLogs 'SHIP_STATUS.txt'))
