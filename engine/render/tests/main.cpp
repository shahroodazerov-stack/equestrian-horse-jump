#include "test.h"
#include <cstring>
Test* tests; int failures;
int main(int argc, char** argv) {
  int ran = 0;
  for (Test* t = tests; t; t = t->next) {
    if (argc > 1 && !std::strstr(t->name, argv[1])) continue;
    int before = failures; t->run(); ran++;
    std::printf("%s %s\n", failures == before ? "ok  " : "FAIL", t->name);
  }
  std::printf("%d tests, %d failures\n", ran, failures);
  return failures != 0;
}
