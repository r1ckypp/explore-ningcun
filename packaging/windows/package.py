"""Package the prebuilt offline game with a 64-bit Windows launcher."""
import argparse
from pathlib import Path
import subprocess
import tempfile
from zipfile import ZIP_DEFLATED, ZipFile

here = Path(__file__).resolve().parent
root = here.parents[1]
parser = argparse.ArgumentParser(description=__doc__)
parser.add_argument("output", type=Path, help="Destination .zip file")
parser.add_argument("--zig", default="zig", help="Zig compiler executable")
args = parser.parse_args()

with tempfile.TemporaryDirectory(dir=args.output.resolve().parent) as temp:
    work = Path(temp)
    exe = work / "ExploreNingcun.exe"
    subprocess.run([args.zig, "cc", "-target", "x86_64-windows-gnu", "-Os",
                    "-s", "-Wl,--subsystem,windows", str(here / "launcher.c"), "-lshell32",
                    "-luser32", "-o", str(exe)], check=True)
    archive = work / "game.zip"
    with ZipFile(archive, "w", ZIP_DEFLATED) as package:
        package.write(exe, exe.name)
        package.write(root / "dist/index.html", "index.html")
        package.write(root / "LICENSE", "licenses/project.txt")
        package.write(root / "dist/three.LICENSE", "licenses/three.txt")
        package.write(root / "地图规划/宁村河湾/立体书/纸材质/LICENSE", "licenses/Papertrails.txt")
        if (root / "LICENSES").exists():
            for license_file in sorted((root / "LICENSES").glob("*.txt")):
                package.write(license_file, "licenses/" + license_file.name)
        package.writestr("启动说明.txt", "Windows 10/11：完整解压后双击 ExploreNingcun.exe。"
                         "启动器用系统默认浏览器打开游戏；也可用 Edge 或 Chrome 打开 index.html。"
                         "需要 WebGL 2。方向键或 WASD 移动，关闭标签页退出。\r\n")
    with ZipFile(archive) as package:
        assert package.testzip() is None
        assert package.read("index.html") == (root / "dist/index.html").read_bytes()
    archive.replace(args.output)
