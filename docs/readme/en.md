<p align="center"><img src="../../Brand/LumaRecode.svg" width="96" height="96" alt="LumaRecode icon" /></p>
<h1 align="center">LumaRecode</h1>

[简体中文](../../README.md) | English | [日本語](ja.md) | [Español](es.md)

LumaRecode is a video tool for Windows and macOS. Compress clips, turn camera Log into shareable HDR or SDR, trim by frame, and export stills. Each platform has a native interface backed by the same FFmpeg transcoding core.

[Project site](https://lumarecode.miku552.top/) · [GitHub downloads](https://github.com/MIKU552/LumaRecode/releases) · [CLI](../cli/en.md) · [Documentation](../README.md#english) · [Changelog](../../CHANGELOG.md#english)

<a href="https://apps.microsoft.com/detail/9N71VF8GJT6F">
  <picture>
    <source media="(prefers-color-scheme: dark)" srcset="https://get.microsoft.com/images/en-us%20light.svg" />
    <source media="(prefers-color-scheme: light)" srcset="https://get.microsoft.com/images/en-us%20dark.svg" />
    <img src="https://get.microsoft.com/images/en-us%20light.svg" alt="Get LumaRecode from Microsoft Store (Windows)" width="200" />
  </picture>
</a>

<table width="100%">
  <thead>
    <tr>
      <th align="center" scope="col" width="50%">Video conversion</th>
      <th align="center" scope="col" width="50%">Images &amp; Motion Photos</th>
    </tr>
  </thead>
  <tbody>
    <tr>
      <td align="center">
        <picture>
          <source media="(prefers-color-scheme: dark)" srcset="../../site/assets/windows-conversion.webp" />
          <img src="../../site/assets/windows-conversion-light.webp" alt="LumaRecode video conversion on Windows" width="100%" />
        </picture>
      </td>
      <td align="center">
        <picture>
          <source media="(prefers-color-scheme: dark)" srcset="../../site/assets/windows-photos.webp" />
          <img src="../../site/assets/windows-photos-light.webp" alt="LumaRecode image and Motion Photo export on Windows" width="100%" />
        </picture>
      </td>
    </tr>
  </tbody>
</table>

## Features

| | Windows 11 · x64 / ARM64 | macOS 27+ · Apple silicon |
| --- | --- | --- |
| Interface | WinUI 3 with Mica and system notifications | SwiftUI with system colors and fonts |
| Video | HEVC, AV1, H.264 · MP4 / MKV | HEVC, AV1, H.264 · MP4 / MKV |
| Quick share | Intel QSV, NVIDIA NVENC, AMD AMF, Media Foundation | Apple VideoToolbox |
| HDR | HLG / PQ, Dolby Vision and HDR10+ input | HLG / PQ, Dolby Vision and HDR10+ input, HLG → Dolby Vision 8.4 export |
| Stills | SDR JPEG / PNG, HDR AVIF, Ultra HDR JPEG | SDR JPEG, HDR HEIC, Adaptive HDR HEIC |
| Motion | Android Motion Photo | Apple Live Photo |

Quick share uses a hardware encoder that passes the device check. Software archive uses x264, x265, or SVT-AV1. Supported camera profiles include DJI D-Log M, Samsung Log, Mi-Log, Apple Log, and Apple Log 2. ProRes RAW support depends on the FFmpeg decoder. [Color conversion](../color-conversion.md#english)

### Hardware testing and maintenance

The software archive and Intel QSV presets come from local comparisons of image quality, file size, and encoding speed. NVIDIA NVENC, AMD AMF, and Media Foundation settings were chosen with reference to vendor documentation and FFmpeg's implementations. The quality values for those backends and Apple VideoToolbox are starting points for tuning. [Encoding preset benchmark](../benchmarks/encoding-benchmark.md#english) · [Hardware encoding references](../architecture.md#windows-hardware-encoding)

The maintainer currently lacks hardware for hands-on testing of NVIDIA NVENC, AMD AMF, and Media Foundation encoders on Qualcomm Snapdragon devices. GitHub Actions builds and runs automated checks for Windows ARM64 and macOS. [Build and test workflow](../../.github/workflows/native-core.yml)

- **Windows ARM64** shares the WinUI 3 interface with x64. Installation, drivers, and hardware encoding still need testing on ARM64 devices.
- **macOS** has a separate SwiftUI interface. Automated tests launch the app and open a sample video. The maintainer currently lacks an Apple Silicon Mac for hands-on review of the layout, interactions, and complete workflows.

Limited access to test devices has put further platform-specific work and preset tuning on hold. Pull requests with fixes or preset adjustments verified on real hardware are welcome. Include the device model, OS and driver versions, and either steps to reproduce or encoding logs to help reviewers verify the changes.

## Install

- **Windows** · Install from the [Microsoft Store](https://apps.microsoft.com/detail/9N71VF8GJT6F), or download manually from GitHub Releases. The MSIX package distributed through Microsoft Store is digitally signed by Microsoft. Choose x64 or ARM64. Run the single EXE directly, extract the portable ZIP and open `LumaRecode.exe`, or install the MSI for your user account. AOT builds run directly. Framework-dependent builds offer a Microsoft download link at startup when the runtime is missing. [.NET 11 Runtime](https://dotnet.microsoft.com/download/dotnet/11.0)
- **macOS** · Drag LumaRecode from the DMG into Applications. The FFmpeg Full edition includes FFmpeg, ffprobe, libplacebo, and MoltenVK. [First launch and tool paths](../dependencies.md#macos-installation-and-distribution)

Editions that use external FFmpeg check PATH and, on macOS, Homebrew. You can also set the paths to `ffmpeg` and `ffprobe` in the app. Log conversion uses `zscale` and `lut3d`. HDR-to-SDR and some Dolby Vision sources use `libplacebo` and Vulkan.

### FFmpeg build credits

Thanks to the FFmpeg project and the build maintainers. Bundled Windows editions, including Microsoft Store, use BtbN on x64 and tordona on ARM64. The macOS FFmpeg Full edition uses Homebrew's build. Upstream licenses and build information are included in the packages. [FFmpeg](https://ffmpeg.org/) · [BtbN](https://github.com/FFmpeg-Builds/FFmpeg-Builds) · [tordona](https://github.com/tordona/ffmpeg-win-arm64) · [Homebrew](https://brew.sh/) · [Windows corresponding source](../windows-ffmpeg-sources.md)

## Preview, trimming and images

1. Open a clip, choose quick share or software archive, and review the output signal and format.
2. Open the timeline to play, step through frames, and set the first and last frames. You can also keep the whole clip.
3. Choose a cover frame on the photo page. On Windows, Android Motion Photo defaults to **Ultra HDR JPEG + SDR video** for HDR footage, with separate controls for the still and video formats. On macOS, Live Photo pairs an SDR JPEG or Adaptive HDR HEIC with a MOV.

## Command line

```powershell
./LumaRecode.exe probe clip.mp4 --json | ConvertFrom-Json
./LumaRecode.exe convert clip.mp4 --preset archive-hevc | Out-Host
```

```sh
/Applications/LumaRecode.app/Contents/MacOS/LumaRecode probe clip.mov
/Applications/LumaRecode.app/Contents/MacOS/LumaRecode convert clip.mov -o out.mkv
```

See the [CLI reference](../cli/en.md) for flags, batch jobs, and output formats.

## Development

- **Windows** · Open `LumaRecode.sln` in Visual Studio or run `./build.ps1` in PowerShell 7. Use `./tools/Package-Windows.ps1` to create packages.
- **macOS** · Open `macOS/LumaRecode.xcodeproj` in Xcode or run `sh tools/build-macos.sh Release --dmg`.
- **Shared core** · `engine/` contains the C ABI, C/C++ transcoding core, and Rust metadata modules. [Architecture](../architecture.md#english)

[Tools and distribution](../dependencies.md#english) · [Encoding benchmarks](../benchmarks/encoding-benchmark.md#english) · [QA guide](../../qa/README.md#english)

## License and credits

Original code is under the [MIT License](../../LICENSE). See [NOTICE](../../NOTICE) for third-party licenses and sources.

Codex for Windows wrote the project code using GPT-6.1 Sol and GPT-6.2 Sol, both at `xhigh`. [MIKU552](https://github.com/MIKU552) defines requirements, supplies test footage, and verifies the app on hardware.
