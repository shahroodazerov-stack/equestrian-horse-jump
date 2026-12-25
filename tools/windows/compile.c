// How long Microsoft's compiler takes for each shader of a list, see shaders.mjs.
//   x86_64-w64-mingw32-gcc -O1 -o compile.exe compile.c -ldxguid
//   compile.exe d3dcompiler_47.dll LIST      LIST has lines of "name profile file"
#include <windows.h>
#include <stdio.h>
#include <stdlib.h>
#include <d3dcompiler.h>
typedef HRESULT (WINAPI *Compile)(LPCVOID,SIZE_T,LPCSTR,const D3D_SHADER_MACRO*,ID3DInclude*,LPCSTR,LPCSTR,UINT,UINT,ID3DBlob**,ID3DBlob**);
int main(int n,char **v){
 HMODULE dll=n>2?LoadLibraryA(v[1]):0;Compile compile=dll?(Compile)GetProcAddress(dll,"D3DCompile"):0;FILE *list=compile?fopen(v[2],"r"):0;
 if(!list){fprintf(stderr,"No compiler or no list\n");return 1;}
 char name[200],profile[20],path[600];LARGE_INTEGER second,from,to;QueryPerformanceFrequency(&second);
 while(fscanf(list,"%199s %19s %599s",name,profile,path)==3){
  FILE *f=fopen(path,"rb");if(!f){printf("%s\t0\t0\tFAILED\n",name);continue;}
  fseek(f,0,SEEK_END);long size=ftell(f);rewind(f);char *text=malloc(size);size=(long)fread(text,1,size,f);fclose(f);
  ID3DBlob *code=0,*said=0;QueryPerformanceCounter(&from);
  // The level that ANGLE asks for, through which a browser on Windows draws.
  HRESULT h=compile(text,size,name,0,0,"main",profile,D3DCOMPILE_OPTIMIZATION_LEVEL2,0,&code,&said);QueryPerformanceCounter(&to);
  printf("%s\t%.0f\t%lu\t%s\n",name,(to.QuadPart-from.QuadPart)*1000.0/second.QuadPart,code?(unsigned long)code->lpVtbl->GetBufferSize(code):0,FAILED(h)?"FAILED":"ok");fflush(stdout);
  if(FAILED(h)&&said)fprintf(stderr,"%s: %.600s\n",name,(char*)said->lpVtbl->GetBufferPointer(said));
  free(text);if(code)code->lpVtbl->Release(code);if(said)said->lpVtbl->Release(said);
 }
 return 0;
}
