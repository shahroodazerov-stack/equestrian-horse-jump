// What the page may call. Every file of this folder is one part of the module.
#pragma once
#define ABI extern "C" __attribute__((visibility("default"),used))
