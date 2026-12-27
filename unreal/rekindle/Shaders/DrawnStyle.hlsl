// Body of the Custom node in M_PP_DrawnStyle. The photographed picture, with his power drawn on top.
// Runs after tone mapping, so colours are what the eye sees, 0 to 1.
// Inputs:
//   Scene float4   the finished picture          Pixel float2   position in 1080p pixels
//   D0, DL, DR, DU, DD   scene depth (cm) here and left, right, up, down
//   NL, NR, NU, ND float3   surface normals next to this pixel
//   S0, SL, SR, SU, SD   custom stencil: 1 on the person a freeze-frame is about
//   Style 0-1, Freeze 0-1, Accent float3, LightSide float2 (which way the key light comes from)
float3 C = Scene.rgb;
float Luma = dot(C, float3(0.299, 0.587, 0.114));
float Near = 1.0 - saturate((D0 - 1500.0) / 7000.0);

// Halftone lives in the shadows only, turned 22 degrees, and fades with distance.
float2 G = float2(Pixel.x * 0.927 - Pixel.y * 0.375, Pixel.x * 0.375 + Pixel.y * 0.927) / 7.0;
float2 Cell = float2(frac(G.x) - 0.5, frac(G.y) - 0.5);
float Shadow = saturate(1.0 - Luma / 0.30);
float Dot = saturate((Shadow * 0.62 - sqrt(Cell.x * Cell.x + Cell.y * Cell.y)) * 6.0);
// Skin stays photographic: the face is where the acting is.
float Print = Style * Near * saturate((Style - 0.12) * 3.0);
C = lerp(C, C * float3(0.30, 0.26, 0.44), Dot * Print * 0.85);

// Ink where depth or direction breaks. Depth steps are measured against distance.
float Step = max(max(abs(DL - D0), abs(DR - D0)), max(abs(DU - D0), abs(DD - D0))) / max(D0, 50.0);
float3 DX = NR - NL;
float3 DY = ND - NU;
float Crease = dot(DX, DX) + dot(DY, DY);
float Line = saturate(max((Step - 0.05) * 14.0, (Crease - 0.7) * 1.4));
C = lerp(C, float3(0.02, 0.015, 0.035), Line * Print * 0.9);

// Rim: the lit side of a silhouette catches the accent colour.
float Side = LightSide.x > 0.0 ? DR - D0 : DL - D0;
float Rim = saturate((Side / max(D0, 50.0) - 0.10) * 5.0) * saturate(Style * 1.6);
C = C + Accent.rgb * (Rim * 0.55 * Near);

// Bolder colour as the style rises.
float L2 = dot(C, float3(0.299, 0.587, 0.114));
C = lerp(float3(L2, L2, L2), C, 1.0 + 0.35 * Style);

// Freeze: the person stays filmed, the world behind them turns to two printed colours.
float Person = S0 > 0.5 ? 1.0 : 0.0;
float Edge = (max(max(SL, SR), max(SU, SD)) > 0.5 && S0 < 0.5) ? 1.0 : 0.0;
float Dots = saturate(((1.0 - Luma) * 0.74 - sqrt(Cell.x * Cell.x + Cell.y * Cell.y)) * 7.0);
float3 Poster = lerp(Accent.rgb * 0.95 + float3(0.05, 0.05, 0.05), float3(0.03, 0.02, 0.05), Dots);
C = lerp(C, lerp(Poster, C, Person), Freeze);
C = lerp(C, float3(0.97, 0.94, 0.86), Edge * Freeze);
return max(C, float3(0.0, 0.0, 0.0));
