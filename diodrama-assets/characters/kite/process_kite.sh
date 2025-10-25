ASP=/Applications/Aseprite.app/Contents/MacOS/aseprite $*

# Emerge
$ASP -b Kite.aseprite --scale 2 --tag Emerge --save-as sprites/kite_{tagframe}.png
# Idle
$ASP -b Kite.aseprite --scale 2 --tag Idle --save-as sprites/kite_{tagframe6}.png

# Walk left
$ASP -b --ignore-layer "Face attack" --ignore-layer "Flair" Kite.aseprite --scale 2 --tag Left --save-as sprites/kite_{tagframe9}.png
# Walk up
$ASP -b --ignore-layer "Face idle" --ignore-layer "Face attack" --ignore-layer "Flair" Kite.aseprite --scale 2 --tag Down --save-as sprites/kite_{tagframe21}.png 
# Walk down
$ASP -b --ignore-layer "Face attack" --ignore-layer "Flair" Kite.aseprite --scale 2 --tag Down --save-as sprites/kite_{tagframe27}.png

# Attack left
$ASP -b --ignore-layer "Face idle" Kite.aseprite --scale 2 --tag Left --save-as sprites/kite_{tagframe33}.png
# Attack up
$ASP -b --ignore-layer "Face idle" --ignore-layer "Face attack" Kite.aseprite --scale 2 --tag Down --save-as sprites/kite_{tagframe45}.png 
# Attack down
$ASP -b --ignore-layer "Face idle" Kite.aseprite --scale 2 --tag Down --save-as sprites/kite_{tagframe51}.png 

# Damage
$ASP -b Kite.aseprite --scale 2 --tag Damage --save-as sprites/kite_{tagframe57}.png 

# Die
$ASP -b Kite.aseprite --scale 2 --tag Die --save-as sprites/kite_{tagframe61}.png 



pushd sprites

# Walk Right
sips --flip horizontal kite_9.png --out kite_15.png
sips --flip horizontal kite_10.png --out kite_16.png
sips --flip horizontal kite_11.png --out kite_17.png
sips --flip horizontal kite_12.png --out kite_18.png
sips --flip horizontal kite_13.png --out kite_19.png
sips --flip horizontal kite_14.png --out kite_20.png

# Walk Up
sips --flip horizontal kite_21.png --out kite_21.png
sips --flip horizontal kite_22.png --out kite_22.png
sips --flip horizontal kite_23.png --out kite_23.png
sips --flip horizontal kite_24.png --out kite_24.png
sips --flip horizontal kite_25.png --out kite_25.png
sips --flip horizontal kite_26.png --out kite_26.png

# Attack Right
sips --flip horizontal kite_33.png --out kite_39.png
sips --flip horizontal kite_34.png --out kite_40.png
sips --flip horizontal kite_35.png --out kite_41.png
sips --flip horizontal kite_36.png --out kite_42.png
sips --flip horizontal kite_37.png --out kite_43.png
sips --flip horizontal kite_38.png --out kite_44.png

# Attack Up
sips --flip horizontal kite_45.png --out kite_45.png
sips --flip horizontal kite_46.png --out kite_46.png
sips --flip horizontal kite_47.png --out kite_47.png
sips --flip horizontal kite_48.png --out kite_48.png
sips --flip horizontal kite_49.png --out kite_49.png
sips --flip horizontal kite_50.png --out kite_50.png

popd