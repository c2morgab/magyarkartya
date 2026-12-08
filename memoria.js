let par_db = 0, zar = false, elso_kartya = null, megtalalt = 0, kattintas = 0, kezdes = 0, idozito = null, masodperc = 0;
function tablazat(e)
{
    e.preventDefault();
    let elso = parseInt(document.getElementById('elso').value);
    let masodik = elso;
    par_db = (elso * masodik) / 2;
    let rnd_array = new Array();
    while (rnd_array.length < par_db)
    {
        let tmp = Math.floor(Math.random() * 32) + 1;
        if (rnd_array.includes(tmp)) continue;
        else rnd_array.push(tmp);
    }
    console.log("Random kártyák: " + rnd_array);
    console.log("Első szám: " + elso + "\nMásodik szám: " + masodik + "\nHány darab pár: " + par_db);

    let sorrend_set = new Set();
    while (sorrend_set.size < par_db * 2)
    {
        sorrend_set.add(Math.floor(Math.random() * (par_db * 2)));
    }
    console.log(sorrend_set);

    let sorrend_tomb = [...sorrend_set];
    let randomizalt_pakli = new Array(par_db * 2);
    for (let i = 0; i < par_db * 2; i++)
    {
        randomizalt_pakli[sorrend_tomb[i]] = rnd_array[Math.floor(i / 2)];
    }
    console.log("Randomizált: " + randomizalt_pakli);
    
    let pakli_sorrend = new Array();
    let pakli_img_sorrend = new Array();
    for (let i = 0; i < randomizalt_pakli.length; i++)
    {
        pakli_sorrend.push(randomizalt_pakli[i]);
        pakli_img_sorrend.push('<img class="elol" src="cards-small/' + pakli_sorrend[i] + '.png">');
    }
    console.log(pakli_sorrend);
    console.log(pakli_img_sorrend);

    let tabla= "";
    for (let i = 0; i < elso; i++)
    {
        tabla += "<tr>";
        for (let j = 0; j < masodik; j++)
        {
            let index = i * masodik + j;
            tabla += '<td data-ertek="';
            tabla += pakli_sorrend[index];
            tabla += '" onclick="kattint(this)">';
            tabla += '<img class="hatoldal" src="cards-small/hatoldal.png">';
            tabla += pakli_img_sorrend[index];
            tabla += "</td>";
        }
        tabla += "</tr>"
    }
    document.getElementById("tablazat").innerHTML = tabla;

    clearInterval(idozito);
    zar = false;
    elso_kartya = null;
    kattintas = 0;
    megtalalt = 0;
    masodperc = 0;
    document.getElementById("katt").textContent = 0;
    document.getElementById("ido").textContent = 0;
    document.getElementById("vege").hidden = true;
    kezdes = Date.now();
    idozito = setInterval(function () {
        masodperc = Math.floor((Date.now() - kezdes) / 1000);
        document.getElementById("ido").textContent = masodperc;
    }, 250)
}

function kattint(td)
{
    if (zar || td.classList.contains("fent") || td.classList.contains("talalt")) return;
    td.classList.add("fent");
    kattintas++;
    document.getElementById("katt").textContent = kattintas;
    
    if (elso_kartya === null) {elso_kartya = td; return;}
    let masodik_kartya = td;
    let tmp = elso_kartya;
    zar = true;
    if (tmp.dataset.ertek === masodik_kartya.dataset.ertek)
    {
        setTimeout(function () {
            tmp.classList.add("talalt");
            masodik_kartya.classList.add("talalt");
            megtalalt++;
            elso_kartya = null;
            zar = false;
            if (megtalalt === par_db) jatekVege();
        }, 500);
    }
    else
    {
        setTimeout(function () {
            tmp.classList.remove("fent");
            masodik_kartya.classList.remove("fent");
            elso_kartya = null;
            zar = false;
        }, 1000);
    }
}

function jatekVege()
{
    clearInterval(idozito);
    masodperc = Math.max(1, Math.floor((Date.now() - kezdes) / 1000));
    document.getElementById("ido").textContent = masodperc;
    document.getElementById("eredmeny").textContent = "Idő: " + masodperc + "mp, kattintások: " + kattintas + ", pontszám: " + (masodperc * kattintas);
    document.getElementById("vege").hidden = false;
}

function mentes()
{
    let nev = document.getElementById("nev").value.trim();
    if (nev === "")
    {
        alert("Nem adtál nevet :(");
        return;
    }

    let lista = rangsorBetolt();
    if (lista.some(function (e) { return e.nev.toLowerCase() === nev.toLowerCase(); }))
    {
        alert("Ez a név már szerepel a rangsorban, adj meg másikat!");
        return;
    }
    
    lista.push(
        {
            nev: nev,
            masodperc: masodperc,
            kattintas: kattintas,
            pont: masodperc * kattintas
        });
    lista.sort(function (a, b)
    {
            return a.pont - b.pont;
    });
    lista.forEach(function (e, i)
    {
        e.helyezes = i + 1;
    });
    localStorage.setItem("memoria_rangsor", JSON.stringify(lista));
    document.getElementById("vege").hidden = true;
    rangsorKiir();
}

function rangsorBetolt()
{
    try
    {
        return JSON.parse(localStorage.getItem("memoria_rangsor")) || [];
    }
    catch (err)
    {
        return [];
    }
}

function rangsorKiir()
{
    let ol = document.getElementById("rangsor");
    ol.innerHTML = "";
    rangsorBetolt().sort(function (a, b)
    {
        return b.pont - a.pont;
    }).forEach(function (e) {
        let li = document.createElement("li");
        li.textContent = e.nev + " - " + e.pont + " pont (" + e.masodperc + " mp, " + e.kattintas + " kattintás)";
        ol.appendChild(li);
    });
}

rangsorKiir();

function rangsorTorles()
{
    if (confirm("Biztosan törlöd a teljes rangsort?"))
    {
        localStorage.removeItem("memoria_rangsor");
        rangsorKiir();
    }
}