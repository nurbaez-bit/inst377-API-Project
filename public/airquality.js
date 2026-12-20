let chart;

async function searchAirQuality(event){
    event.preventDefault();
    let zip = document.getElementById("zipCode").value.trim();

    if(!/^\d{5}$/.test(zip)){
        Swal.fire("Enter a valid ZIP code");
        return;
    }

    try{
        let response = await fetch("/airquality?zipCode=" + zip);
        let data = await response.json();

        if(!response.ok || !Array.isArray(data) || data.length == 0){
            Swal.fire("No results found");
            return;
        }

        let results = document.getElementById("results");
        results.innerHTML = "";
        let highest = data[0];

        for(let i = 0; i < data.length; i++){
            let box = document.createElement("div");
            box.className = "resultBox";
            box.textContent = data[i].reportingAreaName + " | " + data[i].parameterName + " | AQI: " + data[i].nowcastAQI + " | " + data[i].aqiCategoryName;
            results.appendChild(box);

            if(data[i].nowcastAQI > highest.nowcastAQI){
                highest = data[i];
            }
        }

        let save = await fetch("/searches",{
            method: "POST",
            headers: {"Content-Type": "application/json"},
            body: JSON.stringify({
                zip_code: zip,
                location: highest.reportingAreaName,
                aqi: highest.nowcastAQI,
                category: highest.aqiCategoryName,
                pollutant: highest.parameterName
            })
        });

        if(save.ok){
            loadHistory();
        }
        else{
            Swal.fire("Could not save search");
        }
    }
    catch(error){
        console.log(error);
        Swal.fire("Something went wrong");
    }
}

async function compareLocations(event){
    event.preventDefault();
    let zip1 = document.getElementById("zip1").value.trim();
    let zip2 = document.getElementById("zip2").value.trim();

    if(!/^\d{5}$/.test(zip1) || !/^\d{5}$/.test(zip2)){
        Swal.fire("Enter valid ZIP codes");
        return;
    }

    try{
        let r1 = await fetch("/airquality?zipCode=" + zip1);
        let r2 = await fetch("/airquality?zipCode=" + zip2);
        let data1 = await r1.json();
        let data2 = await r2.json();

        if(!r1.ok || !r2.ok || !Array.isArray(data1) || !Array.isArray(data2) || data1.length == 0 || data2.length == 0){
            Swal.fire("No data found");
            return;
        }

        let aqi1 = data1[0].nowcastAQI;
        let aqi2 = data2[0].nowcastAQI;

        for(let i = 0; i < data1.length; i++){
            if(data1[i].nowcastAQI > aqi1){
                aqi1 = data1[i].nowcastAQI;
            }
        }

        for(let i = 0; i < data2.length; i++){
            if(data2[i].nowcastAQI > aqi2){
                aqi2 = data2[i].nowcastAQI;
            }
        }

        if(chart){
            chart.destroy();
        }

        chart = new Chart(document.getElementById("airChart"),{
            type: "bar",
            data: {
                labels: [zip1, zip2],
                datasets: [{
                    label: "AQI",
                    data: [aqi1, aqi2],
                    backgroundColor: ["#654832", "#69764b"]
                }]
            },
            options: {
                scales: {
                    y: {beginAtZero: true}
                }
            }
        });
    }
    catch(error){
        console.log(error);
        Swal.fire("Error comparing locations");
    }
}

async function loadHistory(){
    try{
        let response = await fetch("/searches");
        let data = await response.json();

        if(!response.ok){
            return;
        }

        let history = document.getElementById("history");
        history.innerHTML = "";

        for(let i = 0; i < data.length; i++){
            let row = history.insertRow();
            row.insertCell().textContent = data[i].zip_code;
            row.insertCell().textContent = data[i].location;
            row.insertCell().textContent = data[i].aqi;
            row.insertCell().textContent = data[i].category;
            row.insertCell().textContent = data[i].pollutant;
        }
    }
    catch(error){
        console.log(error);
    }
}

loadHistory();