#include "physics/broad/tree.h"
namespace eq::phys{
void Tree::make(Block&b,i32 items){room=2*items;node=b.many<Node>((usize)room);clear();}
void Tree::clear(){top=none;used=0;free_=node?0:none;for(i32 i=0;i<room;i++)node[i]={nothing,i+1<room?i+1:none,none,none,-1,none,0};}
i32 Tree::fresh(){EQ_ASSERT(free_>=0);const i32 i=free_;free_=node[i].up;node[i]={nothing,none,none,none,0,none,0};used++;return i;}
void Tree::drop(i32 i){node[i].high=-1;node[i].up=free_;free_=i;used--;}
void Tree::mend(i32 i){Node&n=node[i];const Node&a=node[n.left];const Node&b=node[n.right];n.box=both(a.box,b.box);n.high=1+most(a.high,b.high);n.mask=a.mask|b.mask;}
// One of the children changes places with a child of the other, if that leaves less surface.
void Tree::turnAt(i32 i){
 Node&n=node[i];if(n.high<2)return;
 const i32 b=n.left,c=n.right;f32 best=0;i32 what=0;
 const auto ask=[&](i32 whole,i32 stays,i32 comes,i32 k){const f32 g=area(node[whole].box)-area(both(node[stays].box,node[comes].box));if(g>best){best=g;what=k;}};
 if(node[c].high>0){ask(c,node[c].right,b,1);ask(c,node[c].left,b,2);}
 if(node[b].high>0){ask(b,node[b].right,c,3);ask(b,node[b].left,c,4);}
 if(!what)return;
 const i32 in=what<3?c:b,out=what<3?b:c;i32&slot=what&1?node[in].left:node[in].right;const i32 lifted=slot;
 slot=out;node[out].up=in;(what<3?n.left:n.right)=lifted;node[lifted].up=i;mend(in);mend(i);
}
i32 Tree::add(const Box3&b,i32 item,u32 mask){
 const i32 leaf=fresh();if(leaf<0)return none;node[leaf].box=b;node[leaf].item=item;node[leaf].mask=mask;
 if(top<0){top=leaf;return leaf;}
 // Down to the place that adds the least: here, or in one of both children, which this one makes larger by what it brings.
 i32 at=top;
 while(node[at].high>0){
  const Node&n=node[at];const f32 mine=area(n.box),whole=area(both(n.box,b)),here=2*whole,down=2*(whole-mine);
  const auto cost=[&](i32 c){const f32 w=area(both(node[c].box,b));return node[c].high==0?w+down:w-area(node[c].box)+down;};
  const f32 l=cost(n.left),r=cost(n.right);if(here<l&&here<r)break;at=l<=r?n.left:n.right;
 }
 const i32 above=node[at].up,joint=fresh();if(joint<0){drop(leaf);return none;}
 node[joint].up=above;node[joint].left=at;node[joint].right=leaf;node[at].up=joint;node[leaf].up=joint;
 if(above<0)top=joint;else if(node[above].left==at)node[above].left=joint;else node[above].right=joint;
 for(i32 i=joint;i>=0;i=node[i].up){mend(i);turnAt(i);}
 return leaf;
}
void Tree::remove(i32 leaf){
 const i32 up=node[leaf].up;if(up<0){top=none;drop(leaf);return;}
 const i32 other=node[up].left==leaf?node[up].right:node[up].left,above=node[up].up;node[other].up=above;
 if(above<0)top=other;else{if(node[above].left==up)node[above].left=other;else node[above].right=other;}
 drop(up);drop(leaf);for(i32 i=above;i>=0;i=node[i].up){mend(i);turnAt(i);}
}
bool Tree::move(i32 leaf,const Box3&b,f32 air,V3 ahead){
 const Box3&had=node[leaf].box;
 // It is also taken out if its box has become far too large, after a fast flight for example.
 if(holds(had,b)&&holds(grown(stretched(b,ahead),4*air),had))return false;
 const i32 item=node[leaf].item;const u32 mask=node[leaf].mask;remove(leaf);const i32 again=add(stretched(grown(b,air),ahead),item,mask);
 // Two nodes were just given back, and the leaf was the last of them, so it gets its old number again.
 EQ_ASSERT(again==leaf);(void)again;return true;
}
bool Tree::sound()const{
 i32 n=0,live=0;for(i32 i=0;i<room;i++)live+=node[i].high>=0;if(live!=used)return false;if(top<0)return used==0;if(node[top].up>=0)return false;
 i32 stack[128],k=0;stack[k++]=top;
 while(k){const i32 i=stack[--k];const Node&a=node[i];n++;if(a.high==0)continue;const Node&l=node[a.left];const Node&r=node[a.right];
  if(l.up!=i||r.up!=i||a.high!=1+most(l.high,r.high)||!holds(a.box,l.box)||!holds(a.box,r.box)||a.mask!=(l.mask|r.mask)||k>125)return false;stack[k++]=a.left;stack[k++]=a.right;}
 return n==used;
}
f32 Tree::cost()const{f32 s=0;for(i32 i=0;i<room;i++)if(node[i].high>0)s+=area(node[i].box);return top<0||node[top].high==0?0:s/area(node[top].box);}
}
