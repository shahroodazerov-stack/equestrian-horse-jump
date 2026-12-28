// Drawn things as blocks, for tools/riding/fence-blocks.ts. In, for each thing: the number of triangles, the four sides of
// its plan, nine numbers for each triangle. Out: the number of blocks, five numbers for each, and how much is told wrong.
#include "physics/field/blocks.h"
#include "core/memory.h"
#include <cstdio>
#include <vector>
using namespace eq;using namespace eq::phys;
int main(){
 Blocks b(memory::heap(MemTag::Physics));i32 n;std::vector<f32> v;
 while(std::fread(&n,4,1,stdin)==1){
  f32 at[4];v.resize((usize)n*9);if(std::fread(at,4,4,stdin)!=4||std::fread(v.data(),4,v.size(),stdin)!=v.size())return 2;
  b.begin(at[0],at[1],at[2],at[3]);for(i32 i=0;i<n;i++){const f32*p=&v[(usize)i*9];b.surface({p[0],p[1],p[2]},{p[3],p[4],p[5]},{p[6],p[7],p[8]});}
  Fitted o[12];const i32 k=b.finish(o,12);const f32 w=b.wrong();std::fwrite(&k,4,1,stdout);std::fwrite(o,sizeof(Fitted),(usize)k,stdout);std::fwrite(&w,4,1,stdout);
 }
}
