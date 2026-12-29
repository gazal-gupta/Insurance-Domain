// The sample packs carry real inception dates, and V007 fails a date in the past, so the
// checks on them run as if started on this day. Only Date.now() moves (the clock V007
// reads); it still advances, so measured durations stay true.
const real = Date.now;
const offset = Date.parse("2026-09-15T09:00:00Z") - real();
Date.now = () => real() + offset;
