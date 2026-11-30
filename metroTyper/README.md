# Metro Typer

A typing game for learning Melbourne train stations. The train drives along the real tracks on a real map.

## Files
- `index.html`, `style.css`, `script.js`: the game
- `geo-data.js`: real track shapes and station positions for each line (generated from Transport Victoria open data)
- `cover.svg`: title screen artwork

## Data and credits
- Track shapes and stops: Transport Victoria / Department of Transport and Planning open data (Public Transport Lines and Stops, CC BY).
- Map tiles: © OpenStreetMap contributors © CARTO.
- Recall mode switches to the label-free map style so station names are not shown.

## How the data was prepared
The tracks and stations come from Transport Victoria open data. The raw lines file is over 500 MB (all trams, buses and trains), so it is prepared in two steps (see `tools/`):

1. `tools/filter_geo.py` streams the big GeoJSON one feature at a time and keeps only the Metro train features, thinning the track points to roughly every 10 m. This turns 500 MB into a few MB.
2. `tools/build_geo_data.py` builds `geo-data.js`:
   - averages each station's platform stops into one position and snaps it to the nearest point on that line's own track;
   - joins nearby track points into a network and finds the shortest path along the track between each pair of neighbouring stations (`tools/lines.json` holds the station order);
   - cuts out places where the route doubles back, resamples it every 8 m and smooths small sideways zigzags;
   - puts each station on the cleaned route and simplifies the shape.

To rebuild: `pip install numpy scipy`, then run the two commands in the script headers. Spot checks against known coordinates put stations within about 100 m of their real positions.
