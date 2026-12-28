eq_module(horse DEPENDS core physics)
# He is put together once, so that may be slow. In a loop it would be a third of the module.
set_source_files_properties(horse/src/anatomy.cpp PROPERTIES COMPILE_OPTIONS -Os)
