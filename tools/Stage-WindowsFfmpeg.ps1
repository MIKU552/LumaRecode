<# .SYNOPSIS
Stages pinned FFmpeg and Vulkan Runtime binaries for Windows packaging.
#>
[CmdletBinding()]
param(
    [Parameter(Mandatory)][ValidateSet('X64', 'Arm64')][string]$Target,
    [string]$Directory = (Join-Path $PSScriptRoot '../out/ffmpeg-windows'),
    [string]$SourceGuideUrl = 'https://github.com/MIKU552/LumaRecode/blob/main/docs/windows-ffmpeg-sources.md'
)
$ErrorActionPreference = 'Stop'
$PSNativeCommandUseErrorActionPreference = $true

$builds = @{
    X64 = @{
        Name = 'BtbN FFmpeg 9.1'
        File = 'ffmpeg-n9.1-7-gb19b76de55-win64-gpl-shared-9.1.zip'
        Release = 'https://github.com/FFmpeg-Builds/FFmpeg-Builds/releases/download/autobuild-2026-11-30-12-45'
        Hash = '65b78c3dd8e2885e1ac98f8ff39ae04fde4d88e9373fe30f24b87a4644ff3df4'
        RuntimeArch = 'X64'
        RuntimePlatform = 'windows'
        RuntimeDirectory = 'x64'
        RuntimeHash = 'a25a927aa8b9f0371048f1861cf88ac3b9bc9b1fb332c42d897c8ab32695769a'
    }
    Arm64 = @{
        Name = 'tordona FFmpeg 9.1 Full Shared'
        File = 'ffmpeg-9.1-full-shared-win-arm64.7z'
        Release = 'https://github.com/tordona/ffmpeg-win-arm64/releases/download/9.1'
        Hash = '5264a0207924b5dbbda85747229e9362ce1eefbef2ae42cbb7e344bc98411521'
        RuntimeArch = 'ARM64'
        RuntimePlatform = 'warm'
        RuntimeDirectory = '.'
        RuntimeHash = 'fede2cc8b62e55d3b0607019e1f8ca612bc663ae9301be5de10a52329a552271'
    }
}
$cache = (New-Item -ItemType Directory -Path ([IO.Path]::GetFullPath($Directory)) -Force).FullName

function Get-VerifiedArchive([string]$Url, [string]$File, [string]$Hash) {
    $archive = Join-Path $cache $File
    if (!(Test-Path -LiteralPath $archive -PathType Leaf)) {
        $partial = "$archive.$([Guid]::NewGuid().ToString('N')).partial"
        try {
            curl.exe -fsSL --retry 2 --output $partial $Url
            if ((Get-FileHash -LiteralPath $partial).Hash -ne $Hash) { throw "SHA-256 mismatch for $Url." }
            [IO.File]::Move($partial, $archive, $true)
        } finally {
            [IO.File]::Delete($partial)
        }
    } elseif ((Get-FileHash -LiteralPath $archive).Hash -ne $Hash) {
        throw "SHA-256 mismatch for cached archive $archive."
    }
    return $archive
}

$build = $builds[$Target]
$archiveUrl = "$($build.Release)/$($build.File)"
$runtimeVersion = '1.4.363.0'
$runtimeName = "VulkanRT-$($build.RuntimeArch)-$runtimeVersion-Components"
$runtimeUrl = "https://sdk.lunarg.com/sdk/download/$runtimeVersion/$($build.RuntimePlatform)/$runtimeName.zip"
$archive = Get-VerifiedArchive $archiveUrl $build.File $build.Hash
$runtimeArchive = Get-VerifiedArchive $runtimeUrl "$runtimeName.zip" $build.RuntimeHash
$stage = Join-Path $cache "$($Target.ToLowerInvariant())-$([Guid]::NewGuid().ToString('N'))"
$scratch = Join-Path $stage 'extract'
$payload = Join-Path $stage 'FFmpeg'
$bin = (New-Item -ItemType Directory -Path (Join-Path $payload 'bin')).FullName

try {
    $unpacked = Join-Path $scratch 'ffmpeg'
    if ($archive.EndsWith('.7z')) {
        $extractor = Get-Command 7z -ErrorAction SilentlyContinue
        if ($extractor) {
            & $extractor.Source x $archive "-o$unpacked" -y | Out-Null
        } else {
            New-Item -ItemType Directory -Path $unpacked | Out-Null
            tar -xf $archive -C $unpacked
        }
    } else {
        Expand-Archive -LiteralPath $archive -DestinationPath $unpacked
    }
    $bins = @(Get-ChildItem -LiteralPath $unpacked -File -Recurse -Filter 'ffmpeg.exe')
    if ($bins.Count -ne 1 -or $bins[0].Directory.Name -ne 'bin') { throw 'Unexpected FFmpeg archive layout.' }
    $upstreamBin = $bins[0].Directory
    $upstream = $upstreamBin.Parent.FullName
    foreach ($name in @('ffmpeg.exe', 'ffprobe.exe')) {
        Copy-Item -LiteralPath (Join-Path $upstreamBin.FullName $name) -Destination $bin
    }
    Get-ChildItem -LiteralPath $upstreamBin.FullName -File -Filter '*.dll' |
        Copy-Item -Destination $bin
    $notices = @(Get-ChildItem -LiteralPath $upstream -Force | Where-Object Name -Like 'license*')
    if ($notices.Count -eq 0) { throw 'The FFmpeg archive is missing its upstream license.' }
    $notices | Copy-Item -Destination $payload -Recurse
    $readme = Join-Path $upstream 'readme.txt'
    if (Test-Path -LiteralPath $readme -PathType Leaf) { Copy-Item -LiteralPath $readme -Destination $payload }

    $runtimeUnpacked = Join-Path $scratch 'vulkan'
    Expand-Archive -LiteralPath $runtimeArchive -DestinationPath $runtimeUnpacked
    $runtime = Join-Path $runtimeUnpacked $runtimeName
    Copy-Item -LiteralPath (Join-Path $runtime $build.RuntimeDirectory 'vulkan-1.dll') -Destination $bin
    Copy-Item -LiteralPath (Join-Path $runtime 'VulkanRT-License.txt') -Destination $payload

    $arch = $Target.ToLowerInvariant()
    $notice = @"
$($build.Name) for Windows $Target
$archiveUrl
SHA-256 $($build.Hash)

LunarG Vulkan Runtime $runtimeVersion
$runtimeUrl
SHA-256 $($build.RuntimeHash)

Corresponding source, build recipes and upstream licenses
${SourceGuideUrl}#$arch
"@
    [IO.File]::WriteAllText((Join-Path $payload 'BUILDINFO.txt'), $notice + [Environment]::NewLine)
} finally {
    if (Test-Path -LiteralPath $scratch) {
        $resolved = (Resolve-Path -LiteralPath $scratch).Path
        if (!$resolved.StartsWith($stage + [IO.Path]::DirectorySeparatorChar, [StringComparison]::OrdinalIgnoreCase)) {
            throw "Unexpected extraction directory: $resolved"
        }
        Remove-Item -LiteralPath $resolved -Recurse -Force
    }
}
Write-Output $payload
