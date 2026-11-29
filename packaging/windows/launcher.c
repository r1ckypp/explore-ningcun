#include <windows.h>
#include <shellapi.h>
#include <wchar.h>

int WINAPI WinMain(HINSTANCE instance, HINSTANCE previous, LPSTR args, int show) {
    wchar_t page[32768];
    DWORD capacity = sizeof(page) / sizeof(page[0]);
    DWORD length = GetModuleFileNameW(NULL, page, capacity);
    if (length > 0 && length < capacity) {
        wchar_t *name = wcsrchr(page, L'\\');
        if (name && (size_t)(name + 1 - page) + sizeof(L"index.html") / sizeof(wchar_t) <= capacity) {
            wcscpy(name + 1, L"index.html");
            if (GetFileAttributesW(page) != INVALID_FILE_ATTRIBUTES &&
                (INT_PTR)ShellExecuteW(NULL, L"open", page, NULL, NULL, SW_SHOWNORMAL) > 32) {
                return 0;
            }
        }
    }
    MessageBoxW(NULL, L"请完整解压游戏，然后使用 Edge 或 Chrome 打开同目录下的 index.html。",
                L"逛宁村", MB_OK | MB_ICONINFORMATION);
    return 1;
}
