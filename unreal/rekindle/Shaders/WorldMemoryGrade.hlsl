// Body of the Custom node in M_PP_WorldMemory. Returns the final colour for one pixel.
// Inputs: Scene float4, M (0 blackout, 1 remembered), Ring, RingColor float3, RingBrightness.
// The ring here is only a thin line of light: the big shape of a surge is the drawn burst.
float3 C = Scene.rgb;
float Luma = dot(C, float3(0.2126, 0.7152, 0.0722));
// Blackout: moonlit, not flat grey. A third of the colour stays, and the shadows lean blue.
float3 Dark = lerp(float3(Luma, Luma, Luma), C, 0.34) * float3(0.62, 0.70, 0.84);
return lerp(Dark, C, M) + RingColor.rgb * (Ring * RingBrightness);
