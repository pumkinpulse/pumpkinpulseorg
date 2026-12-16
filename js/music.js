const audio = document.getElementById("audio");
const eq1 = document.getElementById("eq1");
const eq2 = document.getElementById("eq2");
const img = document.getElementById("songimg");
const songtitle = document.getElementById("songtitle")

let songnumb = 0;
var legth = 0;
var timestamp = 0;
var songname = 0;

const playlist1 = [
  ['https://files.catbox.moe/otv9lm.mp3','30/30-150','stone sour','comewhatevermay.jpg'],
  ['https://files.catbox.moe/4v66fz.mp3','all in the family','korn','followtheleader.jpg'],
  ['https://files.catbox.moe/kl8ayv.mp3','even flow','pearl jam','ten.jpg'],
  ['https://files.catbox.moe/9phn51.mp3','everlong','foo fighters','shapesandcolours.jpg'],
  ['https://files.catbox.moe/q7jrwl.mp3','killing in the name','rage against the machine','rageagianstthemachine.jpg'],
  ['https://files.catbox.moe/mdlfkn.mp3','trippin on a hole in a paper heart','stone temple pilots','tinymusic.jpg'],
  ['https://files.catbox.moe/6uhbyn.mp3','got the life','korn','followtheleader.jpg'],
  ['https://files.catbox.moe/utsmyg.mp3','come what(ever) may','stone sour','comewhatevermay.jpg'],
  ['https://files.catbox.moe/u97wys.mp3','falling away from me','korn','issues.jpg'],
  ['https://files.catbox.moe/fns7bt.mp3','lift you head up high','bloodhound gang','onefiercebercoaster.jpg'],
  ['https://files.catbox.moe/jke5nu.mp3','why is everybody always picking on me','bloodhound gang','onefiercebercoaster.jpg'],
  ['https://files.catbox.moe/pu6s4k.mp3','vasoline','stone temple pilots',''],
  ['https://files.catbox.moe/i8pgjq.mp3','interstate love song','stone temple pilots',''],
  ['https://files.catbox.moe/4p4jni.mp3','machinehead','bush',''],
  ['https://files.catbox.moe/scky8a.mp3','lump','the presidents of the united states of america',''],
  ['https://files.catbox.moe/lc1lgx.mp3','one last breath','',''],
  ['https://files.catbox.moe/j3wckx.mp3','drive','incubus',''],
  ['https://files.catbox.moe/4bcawz.mp3','peaches','the presidents of the united states of america',''],
  ['https://files.catbox.moe/8mpnxd.mp3','i hate everything about you','three days grace',''],
  ['https://files.catbox.moe/zwwemh.mp3','one week','barenaked ladys',''],
  ['https://files.catbox.moe/2n33jv.mp3','twisted transistor','korn','']
  ];
const playlist2 = [
  ["https://files.catbox.moe/1xgn4i.mp3","cicada","goodkid","cicada.jpg"],
  ["https://files.catbox.moe/70uik4.mp3", "imposter syndrome","sidney gish","imposter_syndrome.jpg"],
  ["https://files.catbox.moe/88m3tx.mp3","the wrong way","sublime","wrong_way.jpeg"],
  ["https://files.catbox.moe/44jhno.mp3","my own worst enemy","lit","my_own_worst_enimy.jpeg"],
  ["https://files.catbox.moe/mub2db.mp3", "walkin on the sun","smash mouth","walkin_on_the_sun.jpeg"],
  ["https://files.catbox.moe/f05adc.mp3","teenage dirtbag","wheetus","reenage_dirtbag.jpg"],
  ["https://files.catbox.moe/td62y5.mp3","pretty fly","the offspring","americana.jpg"],
  ["https://files.catbox.moe/mjam53.mp3","new perspective","panic at the disco","new_perspective.jpg"],  
  ["https://files.catbox.moe/ejv2k2.mp3","stacys mom","bowling for soup","stacys_mom.jpg"],
  ["https://files.catbox.moe/n143dr.mp3","in too deep","sum 41","in_too_deep.png"],
  ["https://files.catbox.moe/ir7c2o.mp3","fat lip","sum 41","fat_lip.jpg"],
  ["https://files.catbox.moe/age1lj.mp3", "everything about you","ugly kid joe","ukj.jpeg"],
  ["https://files.catbox.moe/v2ncqx.mp3","go away","weezer","go_away.jpeg"],
  ["https://files.catbox.moe/kev5hv.mp3","neighbor","ugly kid joe","ukj.jpeg"],
  ["https://files.catbox.moe/6mb3o9.mp3","osmosis","goodkid","osmosis.jpg"],
  ["https://files.catbox.moe/4zpcg7.mp3","even flow","pearl jam","even_flow.jpeg"]
];
const playlists = [
  playlist1,
  playlist2
  ];
var playlist = playlists[0];
eq1.oninput = function() {
  var vol = eq1.value ;
  vol = vol / 100;
  audio.volume = vol;
};

audio.addEventListener("timeupdate", () => {
  eq2.value = audio.currentTime;
});

eq2.oninput = function() {
audio.pause();
audio.currentTime = eq2.value;
audio.play();
};

audio.addEventListener("loadedmetadata", function () {
    eq2.max = audio.duration;
  });
  
function start() {
    audio.src = playlist[songnumb][0];
    songname = playlist[songnumb][1];
    audio.load();
    songtitle.innerHTML = songnumb + "." + playlist[songnumb][1] + "-" + playlist[songnumb][2];
    img.src = '/images/music/album/' + playlist[songnumb][3];
    audio.play();
    musicbar();
}
function musicbar() {
  if ('mediaSession' in navigator) {
    const fullImgUrl = window.location.origin + playlist[songnumb][3];
    navigator.mediaSession.metadata = new MediaMetadata({
      title: playlist[songnumb][1],
      artist: playlist[songnumb][2],
      album: 'My Playlist',
      artwork: [
        { src: playlist[songnumb][3], sizes: '512x512', type: 'image/jpeg' } 
      ]
    });

    // Connect taskbar media controls to the Javascript functions
    navigator.mediaSession.setActionHandler('play', () => play());
    navigator.mediaSession.setActionHandler('pause', () => pause());
    navigator.mediaSession.setActionHandler('previoustrack', () => back());
    navigator.mediaSession.setActionHandler('nexttrack', () => skip());
  }
}
function back() {
  if (songnumb === 0) {
    songnumb = playlist.length -1;
  } else {
    songnumb = songnumb - 1;
  }
  start();
}
function skip() {
  if (songnumb === playlist.length -1) {
    songnumb = 0;
  } else {
    songnumb = songnumb + 1;
  }
  start();
}
function pause(){
  audio.pause();
}
function play(){
  audio.play();
}
function stop(){
  audio.pause();
  audio.currentTime = 0;
}
  start();