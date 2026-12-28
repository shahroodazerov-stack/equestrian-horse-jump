cmake_minimum_required(VERSION 3.22)
project(equestrian_engine LANGUAGES CXX C)

# How to build: engine/build.sh. Why it is built like this: docs/engine.md.
option(EQ_THREADS "Work on several cores (always on natively, a file of its own on the web)" ON)
option(EQ_SAFE "Asserts stay in" OFF)
option(EQ_PROFILING "Profiler scopes stay in" ON)
set(EQ_SANITIZE "" CACHE STRING "address,undefined or thread")

set(CMAKE_CXX_STANDARD 20)
set(CMAKE_CXX_STANDARD_REQUIRED ON)
set(CMAKE_CXX_EXTENSIONS OFF)
set(CMAKE_EXPORT_COMPILE_COMMANDS ON)
if(NOT CMAKE_BUILD_TYPE)
  set(CMAKE_BUILD_TYPE Release)
endif()
set(CMAKE_CXX_FLAGS_RELEASE "-O3")
set(CMAKE_CXX_FLAGS_DEBUG "-O1 -g")

add_library(eq_flags INTERFACE)
target_include_directories(eq_flags INTERFACE ${CMAKE_CURRENT_SOURCE_DIR})
# The same bits everywhere: a product and a sum are never joined into one rounding.
# Names of files begin in engine/, so the module does not depend on whose disk it was built.
target_compile_options(eq_flags INTERFACE -ffile-prefix-map=${CMAKE_CURRENT_SOURCE_DIR}/=
  -ffp-contract=off -fno-exceptions -fno-rtti -fno-strict-aliasing -fvisibility=hidden
  -Wall -Wextra -Wshadow -Wconversion -Wno-sign-conversion -Wno-unused-parameter -Wno-missing-field-initializers)
target_compile_definitions(eq_flags INTERFACE
  $<$<BOOL:${EQ_THREADS}>:EQ_THREADS=1>
  $<$<OR:$<CONFIG:Debug>,$<BOOL:${EQ_SAFE}>>:EQ_ASSERTS=1>
  $<$<BOOL:${EQ_PROFILING}>:EQ_PROFILING=1>)
if(EMSCRIPTEN)
  target_compile_options(eq_flags INTERFACE -msimd128)
  if(EQ_THREADS)
    target_compile_options(eq_flags INTERFACE -pthread)
    target_link_options(eq_flags INTERFACE -pthread)
  endif()
else()
  find_package(Threads REQUIRED)
  target_link_libraries(eq_flags INTERFACE Threads::Threads)
  if(CMAKE_SYSTEM_PROCESSOR MATCHES "x86_64|AMD64")
    target_compile_options(eq_flags INTERFACE -march=x86-64-v2)
  endif()
  if(WIN32)
    target_compile_definitions(eq_flags INTERFACE WIN32_LEAN_AND_MEAN NOMINMAX _WIN32_WINNT=0x0A00)
    target_link_options(eq_flags INTERFACE -static)
    target_link_libraries(eq_flags INTERFACE synchronization)
  endif()
endif()
if(EQ_SANITIZE)
  target_compile_options(eq_flags INTERFACE -fsanitize=${EQ_SANITIZE} -fno-omit-frame-pointer)
  target_link_options(eq_flags INTERFACE -fsanitize=${EQ_SANITIZE})
endif()

enable_testing()
include(cmake/functions.cmake)

# Every folder with a module.cmake is a module. Nobody keeps a list.
file(GLOB found CONFIGURE_DEPENDS RELATIVE ${CMAKE_CURRENT_SOURCE_DIR} */module.cmake)
foreach(file ${found})
  include(${file})
endforeach()
eq_finish()
