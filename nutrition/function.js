// python\nutrition\function.js

let bmr = 0;
let protienday = 0;
let carbday = 0;

let sugarday = 0;
let fullfatday1 = 0;
// let fullfatday2 = 0;
let Sodiumday = 0;

let totalNutrition = {
  calorie: 0,
  protein: 0,
  carb: 0,
  sugar: 0,
  fat: 0,
  sodium: 0,
};

// เก็บประวัติอาหารที่ทานในวันนี้
let foodHistory = [];

// ปุ่ม Search ให้ค้นหาจาก database
let selectedFood = null;

function getSelectedGender() {
  const selectedGender = document.querySelector('input[name="gender"]:checked');
  return selectedGender ? selectedGender.nextElementSibling.innerText : null;
}

// function click_cal() {
// event.preventDefault();
function click_cal(event) {
  if (event) event.preventDefault();
  const requiredInputs = document.querySelectorAll(
    "#form-input-weight [required]",
  );
  let allFilled = true;

  requiredInputs.forEach((input) => {
    if (!input.value.trim()) {
      allFilled = false;
    }
  });

  if (!allFilled) {
    alert("กรอกข้อมูลให้ครบ");
    return;
  }
  const weight = parseFloat(document.getElementById("weight").value);
  const height = parseFloat(document.getElementById("height").value);
  const age = parseFloat(document.getElementById("age").value);
  const gender = document.querySelector('input[name="gender"]:checked').value;

  if (gender === "male") {
    bmr = 66 + 13.7 * weight + 5 * height - 6.8 * age;
  } else if (gender === "female") {
    bmr = 665 + 9.6 * weight + 1.8 * height - 4.7 * age;
  }
  protienday = weight;
  carbday = (45 * bmr) / 100 / 4;
  fullfatday1 = (bmr * 5) / 100 / 9;
  // fullfatday2 = ((bmr * 6)/100) /9;
  sugarday = (10 * bmr) / 100 / 4;

  //<!---------------Input Data User---------------------- Input Data User ----------------------Input Data User-------------------->

  document.getElementById("cal-bnr").innerHTML = `<h4>
         ปริมาณพลังานที่คุณควรได้รับ: ${bmr.toFixed(2)} กิโลแคลอรี่ <br>
         ปริมาณไขมันอิ่มตัวที่คุณควรได้รับ: 20 กรัม หรือ 30 กรัม <br>
         ปริมาณโปรตีนที่คุณควรได้รับ: ${protienday.toFixed(2)} กรัม <br>
         ปริมาณคาร์โบไฮเดรตที่คุณควรได้รับ: ${carbday.toFixed(2)} กรัม <br>
         ปริมาณน้ำตาลที่คุณควรได้รับ: ${sugarday.toFixed(2)} กรัม <br>
         ปริมาณโซเดียมที่คุณควรได้รับ: 2 กรัม หรือ 2,000 มิลลิกรัม <br>
     </h4>`;
}
// ค้นหาอาหารจาก database
async function clickSearch() {
  try {
    const data = {
      NameFood: document.getElementById("ip-search").value.trim(),
    };

    const response = await fetch("http://127.0.0.1:5000/search/food", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify(data),
    });

    const result = await response.json();

    if (!result.data || result.data.length === 0) {
      alert("ไม่พบข้อมูลอาหาร");
      return;
    }

    selectedFood = result.data[0];

    document.getElementById("result").innerHTML = `
      <h4>ผลการค้นหา</h4>
      <table class="table table-bordered">
        <tr>
          <th>ชื่ออาหาร</th>
          <th>พลังงาน (กิโลแคลอรี่)</th>
          <th>ไขมันอิ่มตัว (กรัม)</th>
          <th>โปรตีน (กรัม)</th>
          <th>คาร์โบไฮเดรต (กรัม)</th>
          <th>น้ำตาล (กรัม)</th>
          <th>โซเดียม (มิลลิกรัม)</th>
        </tr>
        <tr>
          <td>${selectedFood.NameFood}</td>
          <td>${selectedFood.CalorieFood}</td>
          <td>${selectedFood.FullFatFood}</td>
          <td>${selectedFood.ProteinFood}</td>
          <td>${selectedFood.CarbohydrateFood}</td>
          <td>${selectedFood.SugarFood}</td>
          <td>${selectedFood.SodiumFood}</td>
        </tr>
      </table>
    `;
  } catch (error) {
    console.error(error);
  }
}

// funtion เพิ่มเมนูอาหารที่ทานในวันนี้
function addFood() {
  if (!selectedFood) {
    alert("กรุณาค้นหาอาหารก่อน");
    return;
  }

  foodHistory.push({
    ...selectedFood,
  });

  calculateTotalNutrition();

  renderSummaryTable();

  // renderGuide(selectedFood);
  renderGuide();
}

async function fetchFoodData(nameFood) {
  try {
    const response = await fetch("http://localhost:5000/search/food", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify({ NameFood: nameFood }),
    });

    const result = await response.json();

    if (result.data) {
      updateTable(result.data);
    } else {
      console.error("No data found");
    }
  } catch (error) {
    console.error("Error fetching food data:", error);
  }
}

// ตัวอย่างการเรียกใช้ฟังก์ชัน
fetchFoodData("ข้าวผัดหมู"); // เปลี่ยนเป็นชื่ออาหารที่ต้องการค้นหา

function updateTable(dataList) {
  selectedFood = dataList[0];

  document.getElementById("result").innerHTML = `
  `;
}

function searchProtein(originalText) {
  // Use regular expression to find the protein value
  originalText = originalText
    .replaceAll(/\(\s*[^)]+\s*\)|[a-zA-Z]+/g, "")
    .replace(/\s+/g, " ")
    .trim();
  originalText = originalText.replaceAll(/\(|\)/g, "");

  let listText_replace = `โปรตีน,ไปรถืน,โปรคีน,โปรคีน,ไปรค็,โปรคีน,ไค่!,โปรถีน,โปรติน,โปรคืีน,โปรดีน,พรกีน,โปรตีน,โปรต็น,โปรต็น,โปรตีน,โปรตีน,โร็ตแง,โปรตีน,โปรคีน,โปรตีน,โปรดีม,โปรตีน,โปรตีน,โปรศีน,โปรคีน,โปรต่,โปรคีน,โปรคีน,โปาคิน,โปรคีน,โปรตีน,โปรตีน,โปรดีน,รตีน,โปรตีน,โปรคีน,โปรตีน,โปรตีน,ไปรคีม,โปรคีน,ไค่,โปรคีน,โปรถีน,โปรตีน,โปรติน,โปรตีน,โปรตีน,โปรตีน,ไรกีน,โปรตีน,โปรต็น,โปรตีน,โปรตีน,โปรตีน,โปรตีน,โปรคีน,โปรตีน,โปรดีม,โปรตีน,โปรตีน,โปรศีน,โปรตีน,โปรคีน,โปรคีน,โปรตีน,โปาฝัน,โปรคีน,โปรตีน,โปรดีน,โปรตีน,รตีน,โปรตีน,โปรเ◌ี!,โปรต่ม,โปรตีน,โปรตีน,เไปรคีน,โปรดีน,ไก่,โปรคีน,โปรถีน,โปรตีน,โปรติน,โปรดีน,โปรตีน,โปรตีน,โปรตีน,โปรต็น,โปรตีน,โปรตีน,โปรตีน,โรําง,โปรตีน,โปรคีน,โปรตีน,โปรดีม,โปรตีน,โปรตีน,โปรตีน,โปรคีน,โปรต่น,โปรคีน,โปรคีน,โปาคิน,โปรคีน,โปรตีน,โปรตีน,โปรตีน,โรตีน,โปรตีน,โปรลีไ,โปรตีน,โปรตีน,โปรตีน`;
  //เขียนคำที่ถูกต้องไว้ด้วย

  let arryreplad = Array.from(
    new Set(listText_replace.split(",").map((item) => item.trim())),
  );
  //let text = "Mr Blue has a blue house and a blue car protein โปรตีน";

  let textReplace = originalText;
  // Loop through the array and replace each string

  let indexReplace = 0;
  for (var i = 0; i < arryreplad.length; i++) {
    let checkIndex = originalText.search(String(arryreplad[i]));
    if (checkIndex != -1) {
      indexReplace = i;
      break; // continue;
    }
  }
  //'paramert_protein' แปลงคำที่เพี้ยนให้คำที่ต้องการ เปลี่ยนแค่คำว่า protein ไม่ต้องเปลี่ยน paramert_
  textReplace = originalText.replace(
    String(arryreplad[indexReplace]),
    "paramert_protein",
  );

  const proteinMatch = textReplace.match(
    /paramert_protein\s*(\d+)\s*[กgn\.]*/i,
  );
  //proteinMatch ชื่อตัวแปล เปลี่ยนได้
  if (proteinMatch && proteinMatch[1]) {
    const proteinValue = parseInt(proteinMatch[1], 10);
    return proteinValue;
  } else {
    return null; // Protein information not found
  }
}

function searchCalorie(originalText) {
  // Use regular expression to find the protein value
  originalText = originalText
    .replaceAll(/\(\s*[^)]+\s*\)|[a-zA-Z]+/g, "")
    .replace(/\s+/g, " ")
    .trim();
  originalText = originalText.replaceAll(/\(|\)/g, "");
  let listText_replace =
    "พลังงานทั้งหมด, กีโลนหลอรี,พลังงานทังหมด,แก้งงานกั้งหมถ,หลัยานแพัทเต,ผลัยานพังฒา,พลังานกัเทมค,สลังฬงานทังหมด,พลังานณเหมค,สลังานทังหมห,พลังงานทังหมก,พลังงานทังทมด,พลังงานทึ2งหมด,พลังงานทังหมด,พลิงงานทั4งหมด,ผลังงานพังหมด,สลั4งาแท้มต,สล้งฬาแพ้งหมด,แล้มานทั4หนด,พล้วานทึ2งหมด,พล้พานพ้หมด,พลังงานทั4งหมค,พลังงานทังหมด,พลังงานทั2งหมค,พลังงานทั2งหมด,พลังงานทั4งหมด,พลังงาทังหมด,สลังาแทหมศ,สลัพาแพังหมค,ที2งนก้แม,สลังงานทั4งหมค,พลังงานทั4งหมด,พทเหลวท,พลังงานทังหมด,พลังงานทังหมด,พลังงานทังหมค,งานทังหมด,พลังงานทั4งหมด,สลังงานทั2งหมค,หลทานท้จทฺ,คa◌ังทนกัvเท,แลัพาแทักฒา,พลังานกัเทมค,สลีฬานทังหมศ,พลังานกัเทมค,พลังงานทังหมถ,พลังงานทั4งหมด,พลังงนท่งหมด,ขลังงานทึ2งหมด,หลังานทั2งหมด,พ่ลิงงานทั4งหมด,ผลังงานทังหมา,สล้งฬาแพ้งหมด,พลังงานทังหมด,แล้บานทิ4หบด,พล้วานกึ2งหมด,คล้งฬานพ้หมด,พลังงาน!ทกั4งหมด,คญิคานทังหมค,พลังงานทังหิมด,พลังงานทั2งหมค,พลังงานทั2งหมด,พลังงานทั4งหมด,พลังงาทังหมด,หลีฬาแท์งหมศ,สลัพาแพังหมค,ทีงฬนกแส,ผลังงานทั4งหมค,ศลังงานทั4งหมด,พลังงานทังหมด,พลังงานทังหมด,พลังงานทังหมค,ขงงานทังหมด,พลังงานทังหมด,หลังานทั4งหมค,หลีทานท่งเทฺ,พลังานทั2งหมด,หลัยาแศ้กฒต,พลังทานกัเทบา,สลังานทังหมห,พลังงานทังหมก,พลังงานทั4งหมด,พลังงานทังทมด,แลิงงานทึ2งหมด,หลังานทั2งหมด,พลังงานทั4งหมด,ผลังานทังหมด,กลัฬานพั4หมด,พลังงานทังหมด,แล้มาทัrบn,มลิงานกึ2งหมด,พลีพานพ์หมด,พลังงานกั4งหมค,พลังงานทังหมด,หลังงานทั2งหมค,พลังงานทั2งหมด,พลังงานทั4งหมด,พลังงาทงหมด,สกีฬาแททมห,หลังาแทังมค,ทีงนก้แค,มลังงานทั4งหมค,พลังงานทังหมด,พลังงานทังหมด,พลังงานทังหมด,พานทังหมด,พลังงานทั4งหมด,กลิมเก็2หก,สมังาแท้งหมค,คa◌ังทนกัvเท,พลังงานทั2งหมด";

  let arryreplad = Array.from(
    new Set(listText_replace.split(",").map((item) => item.trim())),
  );
  //let text = "Mr Blue has a blue house and a blue car protein โปรตีน";
  let textReplace = originalText;
  // Loop through the array and replace each string
  let indexReplace = 0;
  for (var i = 0; i < arryreplad.length; i++) {
    let checkIndex = originalText.search(arryreplad[i]);
    if (checkIndex != -1) {
      indexReplace = i;
      continue;
    }
  }
  textReplace = originalText.replace(
    String(arryreplad[indexReplace]),
    "paramert_Calorie",
  );
  //textReplace = originalText.replaceAll("พลังงานทังหมด", 'paramert_Calorie');
  console.log(textReplace);

  const CalorieMatch = textReplace.match(/paramert_Calorie\s*(\d+)/i);

  if (CalorieMatch && CalorieMatch[1]) {
    const CalorieValue = parseInt(CalorieMatch[1], 10);
    return CalorieValue;
  } else {
    return null;
  }
}

function searchSugar(originalText) {
  originalText = originalText
    .replaceAll(/\(\s*[^)]+\s*\)/g, "")
    .replace(/\s+/g, " ")
    .trim();

  originalText = originalText.replace(/\s+/g, " ").trim();
  console.log("TEXT:", originalText);

  let listText_replace =
    "น้ำตาล,นำตาล,นตล,มาาล,นาตาล,มาาล,น้าตาล,มาาล,บาตาล,มดาา,บาตาล,นํ4าตาล,นาตาล,น่ากล,นํ4าตาล,นาตาล,นาตาล,นาศาล,นาตาา,บาดาล,นํ4าตล,นาตาล,ท่าตา◌ํา,นาตาล,นํ4าตาล,นาmาล,นําตา,นํ4าดาล,นาตาล,น่าตล,น่าตาลน้อยกว่า,นาตาา,บาตาลน้อยกว่า,นาตาล,น้2าตาด,นําตาลน้อยกว่า,นําตาลน้อยกว่า,นาดาล,นาดาล,บาตาล,นาตาล,ม่าดาล,บ่าตาล,นาตาล,มาตาล,นาตาล,มาดาล,นาตาล,มดาา,นํ4าตาล,น่า๓กล,นํ4าตาล,นาตาล,นําตาล,มา,นาตาล,นาตาล,นาตาา,นาตล,นาตาล,ท่าตาล,นาตาล,นํ4าตาล,นาหาล,นําตาล,นาดาล,นาตาล,น่าตล,น่าตาลน้อยกว่า,นาตาา,บาตาล,น่าคาล,น้าคาด,นําตาลน้อยกว่า,นําตาลน้อยกว่า,น่าดาล,นาดาล,บตาล,นาตาล,ม่ากาล,น่าตาล,บ่าตาล,มาตาล,บาตาล,ม้2ดาา,นาตาล,นํ4า๓าล,นําตาล,น่า๓กล,นาตาล,นาตาล,นําตาล,นาตาล,นาตาา,บาตาล,นําตาล,นาตาล,ท่าตาล,นาตาล,นํ4าตาล,นาหาล,นําตาล,นาดาล,นําตาล,น่าตล,น่าศาลน้อยกว่า,นาตาา,บาตาลน้อยกว่า,น่าคาล,น้าคาด,นําตาลน้อยกว่า,นําตาลน้อยกว่า,น่าดาล,นาดาล,บตาล,นาตาล,ม่ากาล,บาตาล";

  let arryreplad = Array.from(
    new Set(listText_replace.split(",").map((item) => item.trim())),
  );

  let textReplace = originalText;
  let indexReplace = 0;
  for (var i = 0; i < arryreplad.length; i++) {
    let pattern = new RegExp(`\\b${arryreplad[i]}\\b`);
    let checkIndex = originalText.search(pattern);
    if (checkIndex != -1) {
      indexReplace = i;
      continue;
    }
  }
  textReplace = originalText.replace(
    String(arryreplad[indexReplace]),
    "paramert_Sugar",
  );

  console.log("TEXT:", originalText);
  console.log("REPLACED:", textReplace);

  const SugarMatch = originalText.match(
    /(น้ำตาล|นตล|นำตาล)[^\d]*([\d]+(?:\.\d+)?)\s*[กg]/i,
  );

  console.log("MATCH:", SugarMatch);
  if (SugarMatch && SugarMatch[2]) {
    return parseFloat(SugarMatch[2]);
  } else {
    return null;
  }
}

function searchCarb(originalText) {
  originalText = originalText
    .replaceAll(/\(\s*[^)]+\s*\)|[a-zA-Z]+/g, "")
    .replace(/\s+/g, " ")
    .trim();
  originalText = originalText.replaceAll(/\(|\)/g, "");
  let listText_replace =
    "คาร์โบไฮเดรตทั้งหมด, คาร์โบไฮเดรต,บไยนรคพัทฒผ,การ์โบไยมารศพัทนเผ,การ์โบไยมารศพัทนเผ ,ศารไบไอเถร๓ทั้งหมถ,การ์โบไยเรศทังหมศ , คาง์โบโตเครคทึงหมค, คาร์โบไยเครทพัทมห, คางรโบโตเครคกึงหมค , การโบไ]เครศทมห, คาร์โบไฮเถรถทังหมถ, คารโบเดรดทังทบด , คาร่โบไฮเดรดทิงหมด , คาร์ไปไฮเดรตทังหมด , ทาร์มอกราทังหมด, หาร์โบไยเครคทังหมด , คาร์โปไยเตรตพัหมด , คร์ปไยเตริตทัหมด , คาร์โบไฮอเดรตทังหมด , คาร์โบไฮเดรตทัวหมด , คาร์ยยเครทพัหมด , คาร์โบไฮเดรตทังหมด , คาร์โบไยเครคทิงหมค , กริปโยเครศท์งหมด , คาร์โบไฮเดรตทังหิมด , การ์โบไฮเครตทังหมค, คาร์โบไฮเดรตทังหมด , คาร์โบไอเดรตทังหมด , ครุปไอเดรตทังหมด , การ์โยโฮเดรดทังหมด, ทมโยเทาศทังเมค, คาร์โบไฮเครตทังหมค, คาร์โบไยเครคทังหมด, คาร์ไบไอเครดทังหมด, คาร์โบไฮเดรตทังหมด, คาร์ยไธเดรตทังทมด , คาร์โบไฮเดรตทังหมด, ครรมีอเดรตกยึทบด , คาร์โปไฮเดรตทังหมด , การ์โบไยเครศทังหมค, คารเมไอเตรตทังหมด , คารบไอเดรตทัชหมด ,การ์โบไยเรคทังหมห , คาง์โบโดเครคทึงหมค , ทร์ไมไยเทรทพิทมห, คาง์โบโตเครคทึงหมค , คาร์โบไฮเถรตทังหมถ, คาร์โบไฮเดรตทังหม, คารโบเดรดทังบ , คาร่โบไฮเดรดทิงหมด , คารไบไฮเดรตทังหมด , คาร์โบไฮเดรตทังหมด , ทร์มอกรเทังทมา, การ์โบไยเครคทังเผมด , คร์ปไยเตริตทัหมด , คาร์โบไฮเดรตทังหมด, คาร์โบไอเดรตทังหมด , คาร์โบไฮเดรตทัวหมด , คาร์ปยเครทพ้ทมด , คาร์โบไฮเดรตทังหมด , คาร์โบไยเครคทังหมค , กรญิโธเครศทังหมด , คาร์โบไฮเดรตทังหิมด, การ์โบไฮเครตทังหมค, คาร์โบไฮเดรตทังหมด , คาร์โบไอเดรตทังหมด , ครรุบไอเดรตทังหมด , การ์โยเฮเดรดทังหมด, ทมโยเทาศทังเมค, ทมัไทคยฝเ◌ัเท , คาร์โบไฮเครตทังหมค, คาร์โบไยเครคทังหมด, ทาาโบโอเควดทังทมค, คาารโบโอเควดทังหมค , คาร์บไฮเดรดทังทมด, คาร์โบไฮเดรตทังหมด, คาร์บไฮเครตทัหมด , คาร์โบไฮเดรตทังหมด, ครมีอดตกึทบด, คาร์โบไฮเดรตทังหมด , การ์โบไยเครคทังหมค, คารบไอเตรตทังหมด , คาร์โบไฮเดรตทังหมด ,การ์โบไยมารศพัพฒผ , คางโบไดเครคกึงหมค , การโบไ]เครศทมห, คางิโบไงเครคทังหมค , คาร์โบไฮเถรถทังหมถ, คาร์โบไฮเดรตทังหมด , คารโบl0เดรดทังทบด , คาร์โบไฮเดรดทิงหมด , ศาร์ไบไฮเดรตทังหมด , คาร์โบไฮเดรตทังหมด , ทร์มอกรเทังทมา , การ์โบไยเครคทังผศ , คร์โปไยเตรตทัหมด ,คาร์โบไฮเดรตทังหมด, คาร์โบไอเดรตทัวหมด , คาร์โบไฮเดรตทัวหมด , คาร์ยยเดรทพัหมด , คาร์โบไฮเดรตทัมหมด , คาร์โบโยเครคทังหมค , กรโ◌่โยเครศท์งหมค , คาร์โบไอเดรตทังหมด, คาร์โบไยเครศทังหมค, คาร์โบไฮเดรต  , คาร์โบไอเดรตทังหมด , ครุปไอเดรตทังหมด , คาร์ไยไฮเตรดทังหมด, ศาร์โบไยเคศพังหมค, ทยํอหฝมเมา , คาร์โบไฮเครตทังหมค , คาร์โบไยเครคทังหมด , ทาารโบโอเครคทงหมค, คาร์บไฮเครดทังทมค , คาร์เบไยเครตทัทมด , คะรมีโอเดรตยึทบด , การ์บไยเครศทังหมศ, คารบไอเดรตทัชหมด , คาร์โบไฮเดรตทังหมด";

  let arryreplad = Array.from(
    new Set(listText_replace.split(",").map((item) => item.trim())),
  );
  let textReplace = originalText;
  let indexReplace = 0;
  for (var i = 0; i < arryreplad.length; i++) {
    let checkIndex = originalText.search(arryreplad[i]);
    if (checkIndex != -1) {
      indexReplace = i;
      break; // continue;
    }
  }
  textReplace = originalText.replace(
    String(arryreplad[indexReplace]),
    "paramert_Carb",
  );
  console.log(textReplace);
  //ไปลบ \s
  const CarbMatch = textReplace.match(/paramert_Carb[^0-9]*([\d\.]+)/i);

  if (CarbMatch && CarbMatch[1]) {
    const CarbValue = parseInt(CarbMatch[1], 10);
    return CarbValue;
  } else {
    return null;
  }
}

function searchFullfat(originalText) {
  originalText = originalText
    .replaceAll(/\(\s*[^)]+\s*\)|[a-zA-Z]+/g, "")
    .replace(/\s+/g, " ")
    .trim();
  originalText = originalText.replaceAll(/\(|\)/g, "");
  let listText_replace =
    "ไขมันอิ่มตัว,ไขมันอิมตัว ,ไพ้นอิมคัว , ไซม้นอ็มด้า  , ไหมนอิมตัว , ไซมนกึมด้า , ไขมันอิมถัว , ไขมันอิมตัว , ไขมันอิมตัว , ไม้เอิต้า, ไไขม้นกึมต้า , ไไพนกึมต้า , ไขบันอิมตัว , ไขมันอิมตัว , ไขมันอืมตัว , ไชมันอีมตัว , ไขมันอิมตัว,  ไขมันอิมตัว, ไขมันอิมตัว , ไขมันอิมตัว , ไขมันอิมตัว , ไขมันอิมตัว, เขมนอีมตา , ไขมันอิมตัว, ไซมันอิมตัว, ไชมันอิมตัว , ไขมันอิมตัว, ไขมันอิมตัว, ไขมันอิมดัว , ไขมันอิมตัว , ไขมันอิมตัว ,ไขมันอิมตัว/ไขมันอิมตัว ,ไพ้นอิมคัว , ไขเอ็มค้า , ไพ้นอิมคัว , ไขมันอิมถัว , ไขมันอิมตัว, ไขมันอิมดัว , ไขมันอิมตัว , ไม้เอ็ด้า, ไไพนกึมต้า , ไขมันอิมตัว, ไขบันอิมตัว , ไขมันอิมตัว , ไขมันอืมตัว , ไขมันอึมตัว , ไขมันอิมตัว, ไขมันอิมตัว, ไขมันอิมตัว , ไขมันอิมตัว , ไขมันอืมตัว , ไขมันอิมตัว, ไข้แเอ็มต้า, ไขมันอิมตัว, ไซมันอิมตัว,ไซมันอิมตัว, ไขมันอิมตัว, ไขมันอิมตัว , ไขมันอิมดัว, ไขมันอิมตัว , ไขมันอิมตัว ,ไขมันอิมตัว ,ไพ้นอิมคัว , ไซมนกึมด้า, ไหมนอิมคัว , ไขมันอิมถัว, ไขมันอิมตัว , ไขมันอืมตัว , ไขมันอืมตัว , ไม้เอ็ด้า, ไไขม้นดึมต้า , ไขมันอิมตัว, ไขบันอิมตัว , ไขมันอิมตัว , ไขมันอีมตัว , ไชมันอีมคัว , ไขมันอิมตัว, ไขมันอิมตัว, ไขมันอิมตัว , ไขมันอิมตัว , ไขมันอิมตัว , ไชมันอึมต้า , ไขม้เเอ็มดา,ไมันอิมตัว, ไซมันอิมตัว, ไชมันยืมตัว, ไขมันอิมตัว , ไขมันอิมตัว ,ไขมันอิมดัว, ไขมันอิมตัว , ไขมันอิมตัว";

  let arryreplad = Array.from(
    new Set(listText_replace.split(",").map((item) => item.trim())),
  );

  let textReplace = originalText;

  let indexReplace = 0;
  for (var i = 0; i < arryreplad.length; i++) {
    let checkIndex = originalText.search(arryreplad[i]);
    if (checkIndex != -1) {
      indexReplace = i;
      continue;
    }
  }
  textReplace = originalText.replace(
    String(arryreplad[indexReplace]),
    "paramert_Fullfat",
  );

  console.log(textReplace);

  const FullfatMatch = textReplace.match(/paramert_Fullfat\s*(\d+)/i);

  if (FullfatMatch && FullfatMatch[1]) {
    const FullfatValue = parseInt(FullfatMatch[1], 10);
    return FullfatValue;
  } else {
    return null;
  }
}

function searchSodium(originalText) {
  originalText = originalText
    .replaceAll(/\(\s*[^)]+\s*\)|[a-zA-Z]+/g, "")
    .replace(/\s+/g, " ")
    .trim();
  originalText = originalText.replaceAll(/\(|\)/g, "");
  let listText_replace =
    "โซเดียม,โชเดียม,ad,เซมยม,ไชเโยม,ชมทิยม , โชเคียม , โซเคียม , โชเคียม , วซเกียม , โชเดียบ ,โซเดียม , ไตวีข , โชเคียม , โซเด็ย , โซด์ย , ซด์ยเ,โชเดียม, โฮเคียม , โซเคียบ, โฮเฝียม , โซเดียม , โซเคียม , โชเคียม , โซเดียม  , โซเดียม , ไซเกียม , โชเคียม, โชเดียม , โชเดียม ,เหทียม , โซเคียม , โชเกียม , โชเคียม , โซเถียม, โชเดียม , โชเดียบ , โซเดียบ , โชเดียม , โซเดียม , โชเคียม , โซด์ย , โซเดียม , โซเดียม , โซเดียม , โซด์เ , โซเดียม , โซเคียม , โชเคียม , โซเดียม , โซเคียม  , โชเดียม , โชเดียม , โชเดียม , โซเคียม  , โซเคียม , โซเคียบ , โฮเคียม , โฮเฝียม , โซเคียม, โซเดียม , โซเคียม , โชเคียม  , โชเดียม  , โซเดียม , ไชก็มฺไเท , ไชเคียม, โชเดียม , โชเดียม , ชมเเม , ชเคียม , วซเกียม , โชเคียม , โซเถียม , โซเดียม, โชเดียม , โซเดียม , โชเดียม , โซเดียม , เชเ◌ียม , โซเด็ย , โซเดียม, โซเดียม , โซเดียบ , โซเดียม , โซเดียบ , โซเคียม , โชเคียม , โชเดียม, โซเคียม, โชเดียม , โชเดียม , โบเดียม , โซเคียม , โซเคียม, โซเคียม , โฮเคียม  , โฮเฝียม , โซเคียม , โชเดียม, โซเคียม , โชเดียม , โชเดียม , โซเดียม , โฮเคียม , โชเดียม , โชเดียม";

  let arryreplad = Array.from(
    new Set(listText_replace.split(",").map((item) => item.trim())),
  );

  let textReplace = originalText;
  let indexReplace = 0;
  for (var i = 0; i < arryreplad.length; i++) {
    let checkIndex = originalText.search(arryreplad[i]);
    if (checkIndex != -1) {
      indexReplace = i;
      continue;
    }
  }
  textReplace = originalText.replace(
    String(arryreplad[indexReplace]),
    "paramert_Sodium",
  );

  console.log(textReplace);

  const SodiumMatch = textReplace.match(/paramert_Sodium\s*(\d+)/i);

  if (SodiumMatch && SodiumMatch[1]) {
    const SodiumValue = parseInt(SodiumMatch[1], 10);
    return SodiumValue;
  } else {
    return null;
  }
}

function clickProcesOCR() {
  const formData = new FormData();
  const imageFile = document.getElementById("image").files[0];

  if (imageFile) {
    formData.append("image", imageFile);

    // Show loading message
    const loading = document.getElementById("loading");

    if (loading) {
      loading.style.display = "block";
    }

    document.getElementById("result").innerHTML = "";

    fetch("http://127.0.0.1:5000/ocr", {
      method: "POST",
      body: formData,
    })
      .then((response) => {
        if (!response.ok) {
          throw new Error("Network response was not ok");
        }
        return response.json();
      })
      .then((data) => {
        // Hide loading message
        // document.getElementById("loading").style.display = "none";

        if (loading) {
          loading.style.display = "none";
        }

        const resultDiv = document.getElementById("result");
        let valueProtein = searchProtein(data.text);
        let valueCalorie = searchCalorie(data.text);
        let valueSugar = searchSugar(data.text);

        let valueCarb = searchCarb(data.text);
        let valueFullfat = searchFullfat(data.text);
        let valueSodium = searchSodium(data.text);
        let dataDisplayGrid = [
          //<-------------Output ฉลากอาหารที่ Scan----------Output ฉลากอาหารที่ Scan---------------------------->
          {
            CalorieFood: isNaN(Number(valueCalorie))
              ? 0
              : Math.floor(Number(valueCalorie)),
            CarbohydrateFood: isNaN(Number(valueCarb))
              ? 0
              : Math.floor(Number(valueCarb)),
            FullFatFood: isNaN(Number(valueFullfat))
              ? 0
              : Math.floor(Number(valueFullfat)),

            NameFood: "อาหารที่แสกน",
            ProteinFood: isNaN(Number(valueProtein))
              ? 0
              : Math.floor(Number(valueProtein)),
            SodiumFood: isNaN(Number(valueSodium))
              ? 0
              : Math.floor(Number(valueSodium)),
            SugarFood: isNaN(Number(valueSugar))
              ? 0
              : Math.floor(Number(valueSugar)),
            scale: 0, // Set scale directly to 0
          },
        ];

        // ข้อมูลโภชนาการที่ตรวจจับได้
        resultDiv.innerHTML = `
                  <h2>OCR Result</h2>
                  <p><strong>Status:</strong> ${data.status}</p>
                  <p>${data.text}</p>

        `;

        try {
          // updateTable(dataDisplayGrid);
          selectedFood = dataDisplayGrid[0];
          foodHistory.push(selectedFood);
          calculateTotalNutrition();
          renderSummaryTable();

          // renderGuide(dataDisplayGrid[0]);
          renderGuide();
        } catch (e) {}
      })
      .catch((error) => {
        console.error("Error:", error);
        document.getElementById("loading").style.display = "none"; // Hide loading on error
        document.getElementById("result").innerText = "Error uploading image.";
      });
  }
}

function showSuggestions(list) {
  const input = document.getElementById("ip-search");
  const suggestBox = document.getElementById("suggest-list");

  suggestBox.innerHTML = "";

  if (!list || list.length === 0) {
    suggestBox.innerHTML = "<div class='suggest-item'>ไม่พบข้อมูล</div>";
    return;
  }

  list.forEach((item) => {
    const div = document.createElement("div");
    div.classList.add("suggest-item");
    div.innerText = item.NameFood;

    div.onclick = () => {
      input.value = item.NameFood;
      suggestBox.innerHTML = "";

      // 🔥 สำคัญ: แสดงข้อมูลทันที
      updateTable([item]);
    };

    suggestBox.appendChild(div);
  });
}

// เลือกรูปภาพสำหรับ OCR
document.addEventListener("DOMContentLoaded", function () {
  const input = document.getElementById("ip-search");
  const suggestBox = document.getElementById("suggest-list");

  let debounceTimer;

  // 🔥 พิมพ์แล้วค้นหา
  input.addEventListener("input", function () {
    clearTimeout(debounceTimer);

    const keyword = this.value.trim();

    if (keyword.length === 0) {
      suggestBox.innerHTML = "";
      return;
    }

    debounceTimer = setTimeout(async () => {
      try {
        const response = await fetch("http://127.0.0.1:5000/search/food", {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
          },
          body: JSON.stringify({ NameFood: keyword }),
        });

        const result = await response.json();
        showSuggestions(result.data);
      } catch (error) {
        console.error(error);
      }
    }, 300); // delay 300ms
  });

  // 🔥 กด Enter
  input.addEventListener("keypress", function (e) {
    if (e.key === "Enter") {
      clickSearch();
    }
  });

  // 🔥 คลิกนอก = ซ่อน dropdown
  document.addEventListener("click", function (e) {
    if (!e.target.closest(".position-relative")) {
      suggestBox.innerHTML = "";
    }
  });
});

// ไม่เลือกรูปภาพสำหรับ OCR
document.addEventListener("DOMContentLoaded", function () {
  const imageInput = document.getElementById("image");
  const fileName = document.getElementById("file-name");

  imageInput.addEventListener("change", function () {
    if (this.files.length > 0) {
      fileName.textContent = this.files[0].name;
    } else {
      fileName.textContent = "ยังไม่ได้เลือกไฟล์";
    }
  });
});

// เช็คว่า สารอาหารที่กินวันนี้ <, > หรือ =  ค่า BMR
function checkStatus(type, value, target) {
  switch (type) {
    // ±10%
    case "calorie":
    case "protein":
    case "carb": {
      const min = target * 0.9;
      const max = target * 1.1;

      if (value < min) return "low";
      if (value > max) return "high";
      return "equal";
    }

    // ไขมันอิ่มตัว ไม่เกินเป้า
    case "fat": {
      if (value > target) return "high";
      return "equal";
    }

    // น้ำตาล ไม่เกินเป้า
    case "sugar": {
      if (value > target) return "high";
      return "equal";
    }

    // โซเดียม 80%-100% ของเป้า
    case "sodium": {
      const min = target * 0.8;

      if (value < min) return "low";
      if (value > target) return "high";
      return "equal";
    }

    default:
      return "equal";
  }
}

function getStatusClass(status) {
  switch (status) {
    case "low":
      return "status-low";

    case "equal":
      return "status-equal";

    case "high":
      return "status-high";

    default:
      return "";
  }
}

// คำเตือน: สารอาหารที่กินวันนี้ <, > หรือ =  ค่าที่แนะนำ
function getMessage(type, status) {
  if (status === "equal") {
    switch (type) {
      case "calorie":
        return "🎉 ยอดเยี่ยม! คุณได้รับพลังงานในปริมาณที่เหมาะสมต่อความต้องการของร่างกาย";

      case "fat":
        return "🎉 ดีมาก! ปริมาณไขมันอิ่มตัวอยู่ในเกณฑ์ที่แนะนำ ช่วยลดความเสี่ยงโรคหัวใจและหลอดเลือด";

      case "protein":
        return "🎉 ยอดเยี่ยม! คุณได้รับโปรตีนเพียงพอต่อการซ่อมแซมและเสริมสร้างกล้ามเนื้อ";

      case "carb":
        return "🎉 ดีมาก! คุณได้รับคาร์โบไฮเดรตในปริมาณที่เหมาะสม ร่างกายมีพลังงานเพียงพอสำหรับกิจกรรมต่าง ๆ";

      case "sugar":
        return "🎉 ยอดเยี่ยม! การบริโภคน้ำตาลอยู่ในเกณฑ์ที่เหมาะสม ช่วยลดความเสี่ยงต่อโรคเบาหวาน";

      case "sodium":
        return "🎉 ดีมาก! ปริมาณโซเดียมอยู่ในเกณฑ์ที่แนะนำ ช่วยลดความเสี่ยงโรคความดันโลหิตสูง";
    }
  }

  if (status === "low") {
    switch (type) {
      case "calorie":
        return "⚠️ พลังงานต่ำกว่าเกณฑ์! ร่างกายอาจขาดพลังงาน อ่อนเพลีย และระบบเผาผลาญพังได้";

      case "fat":
        return "⚠️ ไขมันอิ่มตัวต่ำกว่าเกณฑ์! อาจกระทบต่อการสร้างฮอร์โมนและการดูดซึมวิตามิน";

      case "protein":
        return "⚠️ โปรตีนต่ำกว่าเกณฑ์! เสี่ยงต่อการสูญเสียมวลกล้ามเนื้อและร่างกายซ่อมแซมตัวเองได้ช้า";

      case "carb":
        return "⚠️ คาร์โบไฮเดรตต่ำกว่าเกณฑ์! สมองอาจตื้อ ตกใจง่าย และไม่มีแรงทำกิจกรรม";

      case "sugar":
        return "⚠️ น้ำตาลต่ำกว่าเกณฑ์! ระวังภาวะน้ำตาลในเลือดต่ำ อาจทำให้หน้ามืดหรือวิงเวียนศีรษะ";

      case "sodium":
        return "⚠️ โซเดียมต่ำกว่าเกณฑ์! เสี่ยงต่ออาการอ่อนแรง เป็นตะคริวง่าย และขาดสมดุลน้ำในร่างกาย";
    }
  }

  if (status === "high") {
    switch (type) {
      case "calorie":
        return "🚨 พลังงานเกินเป้าหมาย! ร่างกายจะนำไปสะสมเป็นไขมันส่วนเกินและทำให้อ้วนง่าย";

      case "fat":
        return "🚨 ไขมันอิ่มตัวเกินเกณฑ์! เสี่ยงต่อการเกิดไขมันอุดตันในเส้นเลือดและคอเลสเตอรอลสูง";

      case "protein":
        return "🚨 โปรตีนเกินเป้าหมาย! ทำให้ไตและตับต้องทำงานหนักเกินไปในการขับของเสีย";

      case "carb":
        return "🚨 คาร์โบไฮเดรตเกินเป้าหมาย! ร่างกายเผาผลาญไม่หมดจะถูกเปลี่ยนไปสะสมเป็นไขมันทันที";

      case "sugar":
        return "🚨 น้ำตาลเกินเกณฑ์! ทำให้อินซูลินพุ่งสูง เสี่ยงต่อโรคเบาหวานและแก่ก่อนวัย";

      case "sodium":
        return "🚨 โซเดียมเกินเกณฑ์! ทำให้ร่างกายกักเก็บน้ำจนตัวบวม และเสี่ยงต่อโรคความดันสูง";
    }
  }

  return "";
}

// เช็คว่า สารอาหารที่กินวันนี้ <, > หรือ =  ค่าที่แนะนำ
function renderGuide() {
  const guide = document.getElementById("guide");

  const cal = totalNutrition.calorie;
  const fat = totalNutrition.fat;
  const protein = totalNutrition.protein;
  const carb = totalNutrition.carb;
  const sugar = totalNutrition.sugar;
  const sodium = totalNutrition.sodium;

  const calorieStatus = checkStatus("calorie", cal, bmr);
  const fatStatus = checkStatus("fat", fat, fullfatday1);
  const proteinStatus = checkStatus("protein", protein, protienday);
  const carbStatus = checkStatus("carb", carb, carbday);
  const sugarStatus = checkStatus("sugar", sugar, sugarday);
  const sodiumStatus = checkStatus("sodium", sodium, 2000);

  guide.innerHTML = `
    <h3>คำแนะนำการบริโภค</h3>

    <ul>

      <li>
        พลังงาน ${cal.toFixed(2)} / ${bmr.toFixed(2)} กิโลแคลอรี่
        <br>
        ${getMessage("calorie", calorieStatus)}
      </li>

      <br>

      <li>
        ไขมันอิ่มตัว ${fat.toFixed(2)} / ${fullfatday1.toFixed(2)} กรัม
        <br>
        ${getMessage("fat", fatStatus)}
      </li>

      <br>

      <li>
        โปรตีน ${protein.toFixed(2)} / ${protienday.toFixed(2)} กรัม
        <br>
        ${getMessage("protein", proteinStatus)}
      </li>

      <br>

      <li>
        คาร์โบไฮเดรต ${carb.toFixed(2)} / ${carbday.toFixed(2)} กรัม
        <br>
        ${getMessage("carb", carbStatus)}
      </li>

      <br>

      <li>
        น้ำตาล ${sugar.toFixed(2)} / ${sugarday.toFixed(2)} กรัม
        <br>
        ${getMessage("sugar", sugarStatus)}
      </li>

      <br>

      <li>
        โซเดียม ${sodium.toFixed(2)} / 2000 มิลลิกรัม
        <br>
        ${getMessage("sodium", sodiumStatus)}
      </li>

    </ul>
    `;
}

//  dropdown การค้นหาอาหาร และ การสแกนฉลากอาหาร
// ================= mode switch =================
document.addEventListener("DOMContentLoaded", () => {
  const modeRadios = document.querySelectorAll('input[name="food-mode"]');

  const ocrSection = document.getElementById("ocr-section");

  const searchSection = document.getElementById("search-section");

  modeRadios.forEach((radio) => {
    radio.addEventListener("change", function () {
      if (this.value === "ocr") {
        ocrSection.style.display = "block";
        searchSection.style.display = "none";
      } else {
        ocrSection.style.display = "none";
        searchSection.style.display = "block";
      }

      // reset แค่ input

      document.getElementById("loading").style.display = "none";

      document.getElementById("image").value = "";

      document.getElementById("ip-search").value = "";

      document.getElementById("suggest-list").innerHTML = "";

      document.getElementById("result").innerHTML = "";
    });
  });
});

// ปุ่ม Reset อาหารที่กินวันนี้
function resetNutrition() {
  foodHistory = [];

  totalNutrition = {
    calorie: 0,
    protein: 0,
    carb: 0,
    sugar: 0,
    fat: 0,
    sodium: 0,
  };

  // document.querySelector(".answere").innerHTML = "";
  // document.getElementById("guide").innerHTML = "";
}

// funtion คำนวณสารอาหารใหม่
function calculateTotalNutrition() {
  totalNutrition = {
    calorie: 0,
    protein: 0,
    carb: 0,
    sugar: 0,
    fat: 0,
    sodium: 0,
  };

  foodHistory.forEach((food) => {
    totalNutrition.calorie += Number(food.CalorieFood);
    totalNutrition.protein += Number(food.ProteinFood);
    totalNutrition.carb += Number(food.CarbohydrateFood);
    totalNutrition.sugar += Number(food.SugarFood);
    totalNutrition.fat += Number(food.FullFatFood);
    totalNutrition.sodium += Number(food.SodiumFood);
  });
}

// ตารางอาหารที่กินวันนี้, สารอาหารรวมและ สารอาหารที่คงเหลือ
function renderSummaryTable() {
  const nutrition = document.querySelector(".answere");

  let rows = "";

  foodHistory.forEach((food, index) => {
    rows += `
      <tr>
        <td>${food.NameFood}</td>
        <td>${food.CalorieFood}</td>
        <td>${food.FullFatFood}</td>
        <td>${food.ProteinFood}</td>
        <td>${food.CarbohydrateFood}</td>
        <td>${food.SugarFood}</td>
        <td>${food.SodiumFood}</td>
        <td>
          <button class="btn btn-danger btn-sm" 
          onclick="deleteFood(${index})">
            ลบ
          </button>
        </td>
      </tr>
    `;
  });

  nutrition.innerHTML = `

    <h3>พลังงานที่คุณควรได้รับ ${bmr.toFixed(2)} กิโลแคลอรี่</h3>

    <table class="table table-bordered">

      <thead>
        <tr>
          <th>เมนูอาหาร</th>
          <th>พลังงาน (กิโลแคลอรี่)</th>
          <th>ไขมันอิ่มตัว (กรัม)</th>
          <th>โปรตีน (กรัม)</th>
          <th>คาร์โบไฮเดรต (กรัม)</th>
          <th>น้ำตาล (กรัม)</th>
          <th>โซเดียม (มิลลิกรัม)</th>
          <th>ดำเนินการ</th>
        </tr>
      </thead>

      <tbody>
        ${rows}
      </tbody>

    </table>

    <h4>สรุปรวม</h4>

    <table class="table table-striped">
      <tr>
        <td>พลังงานอาหารรวม</td>
        <td>${totalNutrition.calorie.toFixed(2)}  กิโลแคลอรี่</td>
      </tr>

      <tr>
        <td>ไขมันอิ่มตัวอาหารรวม</td>
        <td>${totalNutrition.fat.toFixed(2)}   กรัม</td>
      </tr>

      <tr>
        <td>โปรตีนอาหารรวม</td>
        <td>${totalNutrition.protein.toFixed(2)}  กรัม</td>
      </tr>

      <tr>
        <td>คาร์โบไฮเดรตอาหารรวม</td>
        <td>${totalNutrition.carb.toFixed(2)}  กรัม</td>
      </tr>

      <tr>
        <td>น้ำตาลอาหารรวม</td>
        <td>${totalNutrition.sugar.toFixed(2)}  กรัม</td>
      </tr>

      <tr>
        <td>โซเดียมอาหารรวม</td>
        <td>${totalNutrition.sodium.toFixed(2)}  มิลลิกรัม</td>
      </tr>
    </table>

    <div class="remain-box">
      <h4 class="remain-title">สารอาหารคงเหลือ</h4>

      <table class="table table-bordered">

        <tr class="${getStatusClass(
          checkStatus("calorie", totalNutrition.calorie, bmr),
        )}">
          <td>พลังงานคงเหลือ</td>
          <td>${(bmr - totalNutrition.calorie).toFixed(2)}  กิโลแคลอรี่</td>
        </tr>

        <tr class="${getStatusClass(
          checkStatus("fat", totalNutrition.fat, fullfatday1),
        )}">
          <td>ไขมันอิ่มตัวคงเหลือ</td>
          <td>${(fullfatday1 - totalNutrition.fat).toFixed(2)}  กรัม</td>
        </tr>

        <tr class="${getStatusClass(
          checkStatus("protein", totalNutrition.protein, protienday),
        )}">
          <td>โปรตีนคงเหลือ</td>
          <td>${(protienday - totalNutrition.protein).toFixed(2)}  กรัม</td>
        </tr>

        <tr class="${getStatusClass(
          checkStatus("carb", totalNutrition.carb, carbday),
        )}">
          <td>คาร์โบไฮเดรตคงเหลือ</td>
          <td>${(carbday - totalNutrition.carb).toFixed(2)}  กรัม</td>
        </tr>

        <tr class="${getStatusClass(
          checkStatus("sugar", totalNutrition.sugar, sugarday),
        )}">
          <td>น้ำตาลคงเหลือ</td>
          <td>${(sugarday - totalNutrition.sugar).toFixed(2)}  กรัม</td>
        </tr>

        <tr class="${getStatusClass(
          checkStatus("sodium", totalNutrition.sodium, 2000),
        )}">
          <td>โซเดียมคงเหลือ</td>
          <td>${(2000 - totalNutrition.sodium).toFixed(2)}  มิลลิกรัม</td>
        </tr>

      </table>
      
    </div>

  `;
}

// Function ลบอาหาร
function deleteFood(index) {
  foodHistory.splice(index, 1);

  calculateTotalNutrition();

  renderSummaryTable();

  renderGuide();
}
