// The few names this module needs of the core. When engine/core is there, this file is its
// core/base.h and nothing else changes.
#pragma once
#if __has_include("core/base.h")
#include "core/base.h"
#else
#include <cstddef>
#include <cstdint>
namespace eq {
using u8=std::uint8_t;using u16=std::uint16_t;using u32=std::uint32_t;using u64=std::uint64_t;
using i8=std::int8_t;using i16=std::int16_t;using i32=std::int32_t;using i64=std::int64_t;
using f32=float;using f64=double;using usize=std::size_t;
}
#endif
#include <cstring>
namespace eq::stream {
// Files are little-endian, and so is every machine the game runs on. Read through memcpy: nothing
// in a file has to lie on an even address.
template<class T>inline T load(const u8*p){T v;std::memcpy(&v,p,sizeof v);return v;}
template<class T>inline void store(u8*p,T v){std::memcpy(p,&v,sizeof v);}
}
