// A rider who tries to break the riding: tools/physics/break.sh builds this with every memory
// access, every index and every conversion watched, and rides all rounds of the game on it.
// He follows the line of the round, as somebody does who wants to get there, and between that
// does what nobody would: all buttons at once, reins torn from side to side, values far
// outside of what a hand can give. Whatever he does, the ride has to stay a ride.
#include "../ride32.cpp"
#include <cstdio>
#include <cstdlib>
#include <vector>

static uint32_t noise=1;
static float any(){noise^=noise<<13;noise^=noise>>17;noise^=noise<<5;return (noise&0xffffff)/16777216.f;}
static float any(float a,float b){return a+(b-a)*any();}
static bool one(float in){return any()*in<1;}

struct Tally{long ticks,fences,falls,refusals,full;int ends[16];float quickest,highest,jump;};
static Tally all;static int broken;
static void wrong(int round,const char*what,double value){
 if(broken++<20)printf("  round %d, tick %.0f: %s, %g. Speed %.2f, gait %.0f, in the air %.2f, fence %.0f\n",round,s.tick,what,value,s.speed,s.gait,s.air,s.next);
}

static std::vector<float> line;static int at,back; // the line of the round, where on it he is, and until when he rides back from a fence
// What the hands do until `until`.
struct Hands{float steer,pace,stride,collection,lateral,leg[2];uint32_t buttons;int until,wild;};
static Hands hands(int tick,int madness){
 Hands h{};h.until=tick+int(any(5,240));h.wild=one(madness==0?1e9f:madness==1?6:1.5f);
 h.collection=any(0,.35f);h.pace=any(-.2f,.6f);h.leg[0]=h.leg[1]=one(4)?any(0,.6f):0;
 if(h.wild){
  const float far=one(4)?1e9f:one(3)?20:1.4f;
  h.steer=any(-far,far);h.pace=any(-far,far);h.stride=any(-far,far);h.collection=any(-far,far);h.lateral=any(-far,far);
  h.leg[0]=any(-1,far);h.leg[1]=any(-1,far);h.buttons=one(2)?uint32_t(any()*4096):0;
 }
 return h;
}
static void ask(const Hands&h,uint32_t help,int madness){
 const Gate&g=gates[min(n-1,int(s.next))];
 const float before=-along(g,s.u,s.v);
 // Along the line of the round, some metres ahead of the nearest point that he has not passed yet.
 float best=1e9f;const int last=int(line.size()/2)-1;int near=at;
 for(int i=max(0,at-20);i<=min(last,at+60);i++){const float far=hypotf(line[2*i]-s.u,line[2*i+1]-s.v);if(far<best){best=far;near=i;}}
 at=near;
 // Past it without a jump: back to the line in front of it.
 if(before<-6&&s.air<0){int there=0;float least=1e9f;for(int i=0;i<=last;i++){const float far=hypotf(line[2*i]-g.u,line[2*i+1]-g.v);if(far<least){least=far;there=i;}}if(at>there+3)near=at=max(0,there-24);}
 int goal=near;for(float far=0;goal<last&&far<5+.4f*s.speed;goal++)far+=hypotf(line[2*goal+2]-line[2*goal],line[2*goal+3]-line[2*goal+1]);
 const float to=atan2f(line[2*goal]-s.u,line[2*goal+1]-s.v);
 float turn=remainderf(to-s.yaw,2*pi);
 // Stopped in front of it: a circle, and once more.
 if(before>-1&&before<5&&s.speed<.4f&&!h.wild&&s.tick>back+900)back=s.tick+500;
 if(s.tick<back)turn=s.tick<back-140||before<7?2:turn;
 input={};input.tick=s.tick+1;input.assist=help;
 input.steer=h.wild?h.steer:clamp(2.2f*turn,-1,1);input.pace=h.pace;input.stride=h.stride;input.collection=h.collection;input.lateral=h.wild?h.lateral:s.air>=0?1:0;
 input.leg[0]=h.leg[0];input.leg[1]=h.leg[1];
 if(!h.wild){
  const bool pulse=int(s.tick)%70<14;
  if(s.gait<(s.tick<back?2:s.mode==2&&madness?4:3)&&int(s.tick)%50==1)input.actions|=1;
  if(s.speed<5.8f&&s.tick>=back)input.leg[0]=input.leg[1]=pulse?.7f:0;
  else if(s.tick<back)input.leg[0]=input.leg[1]=s.speed<1.2f&&pulse?.5f:0;
  if(before>1.5f&&before<3.2f&&one(12))input.actions|=8;
 }
 // Every tick, or now and then: a button held is a button pressed 120 times a second here.
 if(h.buttons&&(h.wild&&int(s.tick)%3==0))input.actions|=h.buttons;
}
static void look(int round,float u,float v,int count){
 const float*x=(const float*)&s;
 for(int i=0;i<192;i++)if(!std::isfinite(x[i])){wrong(round,"a value of the state is no number",i);return;}
 const float went=hypotf(s.u-u,s.v-v)-max(s.speed,1.f)*dt;
 all.quickest=max(all.quickest,s.speed);all.highest=max(all.highest,s.height);
 if(went>all.jump)all.jump=went;
 if(went>.06f)wrong(round,"he is somewhere else, metres",went);
 if(s.speed>21||s.speed<-1.5f)wrong(round,"speed",s.speed);
 if(fabsf(s.height)>6||fabsf(s.pitch)>2||fabsf(s.roll)>2)wrong(round,"he hangs in the world, height",s.height);
 if(s.next<1||s.next>n||s.gait<0||s.gait>4)wrong(round,"fence or gait",s.next);
 if(count>=24)all.full++;
 for(int i=0;i<count;i++){
  for(int j=0;j<12;j++)if(!std::isfinite(((float*)&events[i])[j]))wrong(round,"an event is no number",j);
  const int type=events[i].type;all.fences+=type==Over;all.falls+=type==RiderFall||type==HorseFall;all.refusals+=type==Refusal||type==RunOut;
 }
}
int main(int argc,char**argv){
 if(argc<2)return 2;
 const int from=argc>2?atoi(argv[2]):0,step=argc>3?atoi(argv[3]):1,most=argc>4?atoi(argv[4]):120*150;
 FILE*f=fopen(argv[1],"rb");if(!f)return 2;
 int len;
 for(int round=0;fread(&len,4,1,f)==1;round++){
  bool ok=fread(settings,sizeof settings,1,f)&&fread(loadbuf,sizeof loadbuf,1,f)&&fread(corners,sizeof corners,1,f)&&fread(rises,sizeof rises,1,f)
   &&fread(posts,sizeof posts,1,f)&&fread(things,sizeof things,1,f)&&fread(going::data,sizeof(double),going::room,f)==size_t(going::room);
  int points=0;ok=ok&&fread(&points,4,1,f)==1&&points>1;line.resize(2*max(points,0));ok=ok&&fread(line.data(),8,points,f)==size_t(points);at=back=0;
  if(!ok){printf("The file is cut off\n");return 2;}
  if(round%step!=from)continue;
  if(!sim_load_course(len,32)){wrong(round,"the course is refused",len);continue;}
  noise=2654435761u*(round+1)|1;
  const int madness=round/step%3;const uint32_t help=round/step%2?uint32_t(any()*48):round/step%4?45:21;
  Hands h=hands(0,madness);std::vector<World> kept(1);std::vector<Input> said;int again=int(any(300,4000));
  int t=0;
  for(;t<most&&!s.status;t++){
   if(t>=h.until)h=hands(t,madness);
   if(one(2000)){ // what the page would never send is turned down and changes nothing
    ask(h,help,madness);input.steer=one(2)?NAN:INFINITY;const float was=s.u;if(sim_step()!=-1||s.u!=was)wrong(round,"took a value that is no number",0);
    ask(h,help,madness);input.tick+=1;if(sim_step()!=-1)wrong(round,"took a tick twice",0);
   }
   ask(h,help,madness);
   if(t==again){sim_snapshot();kept[0]=copybuf;said.clear();}
   if(t>=again&&t<again+400)said.push_back(input);
   const float u=s.u,v=s.v;const int got=sim_step();
   if(got<0){wrong(round,"turned down a tick",got);break;}
   look(round,u,v,got);
   if(t==again+399){ // taken back and ridden again he comes to the same place, bit for bit
    std::vector<World> then(1);then[0]=world;copybuf=kept[0];
    if(!sim_restore(sizeof(World)))wrong(round,"cannot go back",0);
    for(const Input&i:said){input=i;sim_step();}
    if(memcmp(&then[0].s,&world.s,sizeof(State)))wrong(round,"ridden again it is another ride",0);
    again=t+int(any(300,4000));
   }
  }
  all.ticks+=t;all.ends[min(15,int(s.status))]++;
 }
 printf("%ld ticks, %ld fences, %ld refusals, %ld falls. Fastest %.1f m/s, highest %.2f m, largest step beside his speed %.3f m, ticks with more events than fit: %ld\nEnds:",all.ticks,all.fences,all.refusals,all.falls,all.quickest,all.highest,all.jump,all.full);
 for(int i=0;i<16;i++)if(all.ends[i])printf(" %d of kind %d,",all.ends[i],i);
 printf(" %d things wrong\n",broken);return broken>0;
}
