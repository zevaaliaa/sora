// Tiap bagian berdiri sendiri: satu yang gagal tidak menghentikan yang lain.
initMap();ringkasanHome();Riwayat.mulai();
loadReports().then(()=>muat3D()).then(()=>HOOK.kota()).catch(e=>console.error(e));
muatAntre();
