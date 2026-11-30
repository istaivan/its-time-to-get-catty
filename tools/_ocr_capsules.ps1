Add-Type -AssemblyName System.Runtime.WindowsRuntime
$asTaskOp = [System.WindowsRuntimeSystemExtensions].GetMethods() | Where-Object { 
    $_.Name -eq 'AsTask' -and $_.IsGenericMethod -and $_.GetParameters().Count -eq 1 -and $_.GetParameters()[0].ParameterType.Name -eq 'IAsyncOperation`1' 
}[0]

function Await-Op($asyncOp, $resultType) {
    $m = $asTaskOp.MakeGenericMethod($resultType)
    $t = $m.Invoke($null, @($asyncOp))
    $t.Wait()
    return $t.Result
}

function Run-Ocr($path) {
    try {
        $file = Await-Op ([Windows.Storage.StorageFile]::GetFileFromPathAsync($path)) ([Windows.Storage.StorageFile])
        $stream = Await-Op ($file.OpenAsync([Windows.Storage.FileAccessMode]::Read)) ([Windows.Storage.Streams.IRandomAccessStream])
        $decoder = Await-Op ([Windows.Graphics.Imaging.BitmapDecoder]::CreateAsync($stream)) ([Windows.Graphics.Imaging.BitmapDecoder])
        $bitmap = Await-Op ($decoder.GetSoftwareBitmapAsync()) ([Windows.Graphics.Imaging.SoftwareBitmap])
        $engine = [Windows.Media.Ocr.OcrEngine]::TryCreateFromUserProfileLanguages()
        $result = Await-Op ($engine.RecognizeAsync($bitmap)) ([Windows.Media.Ocr.OcrResult])
        Write-Output "=== $path ==="
        foreach ($line in $result.Lines) {
            Write-Output ("  " + $line.Text)
        }
    } catch {
        Write-Output "Error on $path : $_"
    }
}

$dirs = @(
    'D:\DPS Phaser Projects\Rider Of The Nine Planes\Steamworks Stuff 2026-10-30\Capsule Images',
    'D:\DPS Phaser Projects\Rider Of The Nine Planes\Steamworks Stuff 2026-10-30\Library Assets'
)

foreach ($dir in $dirs) {
    Get-ChildItem $dir -File | ForEach-Object { Run-Ocr $_.FullName }
}
