# Windows FFmpeg 源码 / Windows FFmpeg sources

Windows 内置版和 Microsoft Store 版随包附带上游 FFmpeg、ffprobe 和运行库。包内 `FFmpeg/BUILDINFO.txt` 记录上游压缩包、SHA-256 和该版本的源码入口。此处链接到对应构建使用的 FFmpeg 源码、依赖配方和补丁。FFmpeg 及其依赖的许可证随程序发放。

The bundled Windows builds and the Microsoft Store package ship upstream FFmpeg, ffprobe, and runtime libraries. The included `FFmpeg/BUILDINFO.txt` identifies the archives, SHA-256 checksums, and this versioned source guide. The links below identify the FFmpeg source revisions, build recipes, and dependency sources. Upstream license notices are included with the binaries.

## x64

BtbN FFmpeg 9.1 GPL Shared · 2026-11-30

- [上游发布 / Upstream release](https://github.com/FFmpeg-Builds/FFmpeg-Builds/releases/tag/autobuild-2026-11-30-12-45)
- [FFmpeg source at b19b76de55](https://github.com/FFmpeg/FFmpeg/tree/b19b76de5528db185d0887a931957afbb16d3194)
- [BtbN build recipes, library pins, and patches at c749f2e](https://github.com/FFmpeg-Builds/FFmpeg-Builds/tree/c749f2e6531ef8ff4b83c5babe7af739d5243aa6) · [Dependency source download script](https://github.com/FFmpeg-Builds/FFmpeg-Builds/blob/c749f2e6531ef8ff4b83c5babe7af739d5243aa6/download.sh)

## ARM64

tordona FFmpeg 9.1 Full Shared

- [上游发布 / Upstream release](https://github.com/tordona/ffmpeg-win-arm64/releases/tag/9.1)
- [FFmpeg source at 74e4393595](https://github.com/FFmpeg/FFmpeg/tree/74e4393595cf2b5857f0da925c4e0dd74ea306e5)
- [tordona build recipes and dependency instructions at 1fe3aa7](https://github.com/tordona/ffmpeg-win-arm64/tree/1fe3aa7e4f0e1fc056cc4b55539dcfccb5c91743) · [Build instructions](https://github.com/tordona/ffmpeg-win-arm64/blob/1fe3aa7e4f0e1fc056cc4b55539dcfccb5c91743/BUILDING.md) · [Dependency source archives](https://repo.msys2.org/mingw/sources/)

包内 `FFmpeg/readme.txt` 保留上游记录的依赖版本和构建配置。 / The included `FFmpeg/readme.txt` retains the upstream dependency versions and build configuration.

## Vulkan Runtime

Both architectures include the Vulkan loader from LunarG Vulkan Runtime 1.4.363.0. [Runtime downloads and license](https://vulkan.lunarg.com/sdk/home/) · [Vulkan Loader source](https://github.com/KhronosGroup/Vulkan-Loader/tree/vulkan-sdk-1.4.363.0)
