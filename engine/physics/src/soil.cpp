#include "physics/ground/soil.h"
namespace eq::phys{
namespace{
// Dry, damp and soaked. Sand and fibre when damp are measured, see soil.h. The others are judgement between them and
// the words that racecourses use, from good to firm over soft to heavy: no source gives one number for them.
constexpr Soil table[footings][3]={
 //  k      m     thick springs sticks rubs shear steep swells loose closes
 {{30e6f,.020f, 60e3f,.30f,26e3f,.60f,.008f,2.2f,.25f,.25f,0},{15e6f,.032f, 80e3f,.22f,20e3f,.54f,.010f,1.8f,.35f,.35f,.02f},{6e6f,.060f,120e3f,.10f,10e3f,.36f,.018f,1.2f,.60f,.55f,.15f}},// turf
 {{7e6f,.036f, 8e3f,.08f, .6e3f,.62f,.016f,.62f,.55f,1.f,.10f},{12.3e6f,.0220f,14e3f,.10f,5e3f,.66f,.010f,1.3f,.35f,.60f,.0f},{6.5e6f,.040f,110e3f,.10f,2.5e3f,.52f,.014f,.8f,.55f,.50f,.25f}},// sand
 {{9e6f,.028f, 10e3f,.15f,6e3f,.68f,.012f,1.1f,.30f,.60f,0},{9.56e6f,.0260f,12e3f,.16f,9e3f,.72f,.010f,1.5f,.28f,.45f,0},{8e6f,.031f,50e3f,.13f,7e3f,.66f,.011f,1.2f,.35f,.40f,.05f}},// fibre
 {{7e6f,.045f, 20e3f,.06f,.5e3f,.60f,.018f,.60f,.60f,1.f,.12f},{17e6f,.021f, 70e3f,.18f,5e3f,.64f,.009f,1.4f,.35f,.55f,0},{8e6f,.034f,110e3f,.12f,2e3f,.55f,.012f,.7f,.55f,.45f,.35f}},// strand
 {{36e6f,.014f, 50e3f,.20f,14e3f,.62f,.007f,1.6f,.30f,.70f,0},{13e6f,.034f, 90e3f,.12f,16e3f,.50f,.011f,1.5f,.45f,.45f,.02f},{4.5e6f,.085f,160e3f,.05f,6e3f,.28f,.022f,.9f,.75f,.60f,.30f}},// track
 {{42e6f,.012f, 30e3f,.10f,1e3f,.72f,.012f,.75f,.45f,.80f,0},{40e6f,.013f, 40e3f,.10f,2e3f,.72f,.012f,.80f,.45f,.70f,0},{32e6f,.016f,60e3f,.10f,2e3f,.68f,.013f,.75f,.50f,.60f,.05f}},// gravel
 {{12e6f,.040f, 90e3f,.08f,14e3f,.46f,.012f,1.4f,.55f,.45f,.05f},{5e6f,.090f,160e3f,.05f,7e3f,.27f,.022f,.9f,.75f,.60f,.30f},{2.6e6f,.150f,220e3f,.03f,3.5e3f,.18f,.030f,.5f,.85f,.65f,.60f}},// mud
 {{10e6f,.030f,140e3f,.10f,2e3f,.55f,.014f,.6f,.60f,.20f,.70f},{10e6f,.030f,140e3f,.10f,2e3f,.55f,.014f,.6f,.60f,.20f,.70f},{8e6f,.040f,160e3f,.08f,2e3f,.50f,.016f,.5f,.65f,.20f,.80f}},// the bed of a ford
};
}
Soil mix(const Soil&a,const Soil&b,f32 t){return {mix(a.k,b.k,t),mix(a.m,b.m,t),mix(a.thick,b.thick,t),mix(a.springs,b.springs,t),mix(a.sticks,b.sticks,t),mix(a.rubs,b.rubs,t),mix(a.shear,b.shear,t),mix(a.steep,b.steep,t),mix(a.swells,b.swells,t),mix(a.loose,b.loose,t),mix(a.closes,b.closes,t)};}
Soil soilOf(Footing f,f32 wet){const Soil*r=table[(i32)f];wet=2*within(wet,0.f,1.f);return wet<1?mix(r[0],r[1],wet):mix(r[1],r[2],wet-1);}
Soil trodden(const Soil&s,f32 firm){Soil o=s;firm=within(firm,0.f,1.f);o.k*=1+1.6f*firm;o.m*=1-.45f*firm;o.sticks*=1+.5f*firm;o.loose*=1-.5f*firm;o.swells*=1-.3f*firm;return o;}
f32 heldAfter(const Soil&s,f32 j){return j<=0?0:1-exp2(-1.442695f*j/s.shear);}
f32 slipFor(const Soil&s,f32 share){if(share<=0)return 0;return -s.shear*.6931472f*log2(1-least(share,.99f));}
}
