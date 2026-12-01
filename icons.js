const paths = {
 book:'<path d="M12 5.5C8 3.3 5.6 3.6 2.5 4.8v14c3.2-1.1 6.2-1.1 9.5 1 3.3-2.1 6.3-2.1 9.5-1v-14C18.4 3.6 16 3.3 12 5.5Z"/><path d="M12 5.5v14"/>',
 history:'<path d="M3 10a9 9 0 1 1 1.8 7.6M3 4v6h6m3-4v6l4 2"/>',
 close:'<path d="m6 6 12 12M18 6 6 18"/>',
 check:'<path d="m4 12 5 5L20 6"/>',
 feather:'<path d="M3 21 15 9m-9 9 2-8 6.5-6.5a4 4 0 0 1 6 5.5L14 16l-8 2Zm6-8v5"/>',
 lock:'<rect x="5" y="10" width="14" height="11" rx="2"/><path d="M8 10V7a4 4 0 0 1 8 0v3"/>',
 chevron:'<path d="m9 5 7 7-7 7"/>',back:'<path d="m14 5-7 7 7 7"/>',
 hourglass:'<path d="M5 3h14M5 21h14M7 3v3c0 3 2 4 5 6-3 2-5 3-5 6v3m10-18v3c0 3-2 4-5 6 3 2 5 3 5 6v3"/>',
 leaf:'<path d="M4 18C0 4 11 4 21 3c-1 10-4 19-16 16m0 0 10-10"/>',
 sound:'<path d="M3 9h4l5-4v14l-5-4H3zM15.5 8.5a5 5 0 0 1 0 7m2.8-10a9 9 0 0 1 0 13"/>',
 mute:'<path d="M3 9h4l5-4v14l-5-4H3zm13 1 5 5m0-5-5 5"/>',
 pin:'<path d="M19 10c0 5-7 11-7 11S5 15 5 10a7 7 0 1 1 14 0Z"/><circle cx="12" cy="10" r="2"/>',
 route:'<circle cx="4" cy="16" r="2"/><circle cx="19" cy="6" r="2"/><path d="M6 16h3l5-10h3"/>',
 save:'<path d="M3 3h14l4 4v14H3zM7 3v6h9V3M7 21v-7h10v7"/>',
 choice:'<path d="M4 5h3v3H4zm0 11h3v3H4zm7-10h9m-9 11h9"/>',
 sun:'<circle cx="12" cy="12" r="4"/><path d="M12 2v2m0 16v2M2 12h2m16 0h2M5 5l1.5 1.5m11 11L19 19M19 5l-1.5 1.5m-11 11L5 19"/>',
 chest:'<rect x="3" y="5" width="18" height="14" rx="1"/><path d="M3 10h18m-11 0v3h4v-3"/>',
 note:'<path d="M5 3h14v18H5zM9 8h6M9 12h6"/>'
};
export function icon(name,size=20){return '<svg aria-hidden="true" width="'+size+'" height="'+size+'" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round">'+(paths[name]||'')+'</svg>';}
