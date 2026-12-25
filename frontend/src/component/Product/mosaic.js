// A list where the first thing is large, in the place of four small ones.
export const isLarge = (i, count) => i === 0 && count > 2;

// How many places are still free in the last row, for rows of four, three and two.
// A full row has none free: then it's a whole new row.
export const placesLeft = (count, large) => {
  const left = (columns, extra) => columns - ((count + (large ? extra : 0)) % columns);
  return { of4: left(4, 3), of3: left(3, 3), of2: left(2, 1) };
};
