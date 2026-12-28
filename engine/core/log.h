// EQ_LOG(physics, "a pole left its cup at %.2f m/s", v). Goes to the console
// unless the host sets a sink. Not for every step: it takes a lock and writes.
#pragma once
#include "core/base.h"

namespace eq {
enum class LogLevel : u8 { Detail, Info, Warning, Error };
using LogSink = void (*)(LogLevel level, const char* channel, const char* text);
void setLogSink(LogSink sink);       // nothing: back to the console
void setLogLevel(LogLevel least);    // what is below it is not written. Info at the start
__attribute__((format(printf, 3, 4))) void logWrite(LogLevel level, const char* channel, const char* format, ...);
#define EQ_LOG(channel, ...) ::eq::logWrite(::eq::LogLevel::Info, #channel, __VA_ARGS__)
#define EQ_WARN(channel, ...) ::eq::logWrite(::eq::LogLevel::Warning, #channel, __VA_ARGS__)
#define EQ_ERROR(channel, ...) ::eq::logWrite(::eq::LogLevel::Error, #channel, __VA_ARGS__)
}  // namespace eq
