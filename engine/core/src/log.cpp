#include "core/log.h"
#include "core/lock.h"
#include <atomic>
#include <cstdarg>
#include <cstdio>

namespace eq {
static std::atomic<LogSink> sink{nullptr};
static std::atomic<LogLevel> least{LogLevel::Info};
static Lock lock;
void setLogSink(LogSink s) { sink.store(s); }
void setLogLevel(LogLevel l) { least.store(l); }
void logWrite(LogLevel level, const char* channel, const char* format, ...) {
  if (level < least.load(std::memory_order_relaxed)) return;
  char text[1024];
  va_list a;
  va_start(a, format);
  std::vsnprintf(text, sizeof text, format, a);
  va_end(a);
  LockScope hold(lock);
  if (const LogSink s = sink.load()) return s(level, channel, text);
  char line[1200];
  static const char* const marks[] = {"", "", "warning: ", "ERROR: "};
  const int n = std::snprintf(line, sizeof line, "[%s] %s%s\n", channel, marks[int(level)], text);
  os::write(line, usize(clamp(n, 0, int(sizeof line) - 1)), level >= LogLevel::Warning);
}
}  // namespace eq
