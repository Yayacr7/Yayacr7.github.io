// Body of the Custom node in M_PP_WorldMemory. Returns the final colour for one pixel.
// Inputs: Scene float4, M (0 blackout, 1 remembered), Ring, RingColor float3, RingBrightness.
float3 C = Scene.rgb;
float Luma = dot(C, float3(0.2126, 0.7152, 0.0722));
// Blackout: most colour gone, a little darker, a little blue.
float3 Dark = lerp(float3(Luma, Luma, Luma), C, 0.18) * float3(0.50, 0.57, 0.68);
return lerp(Dark, C, M) + RingColor.rgb * (Ring * RingBrightness);
