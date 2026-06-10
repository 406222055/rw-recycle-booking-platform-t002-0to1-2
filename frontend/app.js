const api = {
  categories: "/api/categories",
  appointments: "/api/appointments"
};

const statusOptions = [
  ["pending", "待确认"],
  ["scheduled", "已预约"],
  ["assigned", "已派单"],
  ["completed", "已完成"],
  ["cancelled", "已取消"]
];

const bookingForm = document.querySelector("#bookingForm");
const categorySelect = document.querySelector("#categorySelect");
const appointmentList = document.querySelector("#appointmentList");
const statusFilter = document.querySelector("#statusFilter");
const keywordInput = document.querySelector("#keywordInput");
const formMessage = document.querySelector("#formMessage");
const summaryTotal = document.querySelector("#summaryTotal");

const reviewQuery = document.querySelector("#reviewQuery");
const userAppointmentList = document.querySelector("#userAppointmentList");

const reviewModal = document.querySelector("#reviewModal");
const reviewModalAppointment = document.querySelector("#reviewModalAppointment");
const starRating = reviewModal.querySelector('[data-role="starRating"]');
const reviewModalMessage = document.querySelector("#reviewModalMessage");
const ratingInput = reviewModal.querySelector('input[name="rating"]');
const commentInput = reviewModal.querySelector('textarea[name="comment"]');
const submitReviewBtn = reviewModal.querySelector('[data-role="submitReview"]');
const cancelReviewBtn = reviewModal.querySelector('[data-role="cancelReview"]');
const modalMask = reviewModal.querySelector('[data-role="modalMask"]');

let currentReviewAppointmentId = null;

async function request(url, options = {}) {
  const response = await fetch(url, {
    headers: { "Content-Type": "application/json" },
    ...options
  });
  const result = await response.json();
  if (!response.ok) {
    const details = Array.isArray(result.details) ? result.details.join("；") : "";
    throw new Error(details || result.message || "请求失败");
  }
  return result.data;
}

async function loadCategories() {
  const categories = await request(api.categories);
  categorySelect.innerHTML = categories
    .map(category => `<option value="${category.id}">${category.name} - ${category.description}</option>`)
    .join("");
}

function getAppointmentUrl() {
  const params = new URLSearchParams();
  params.set("status", statusFilter.value);
  if (keywordInput.value.trim()) {
    params.set("keyword", keywordInput.value.trim());
  }
  return `${api.appointments}?${params.toString()}`;
}

async function loadAppointments() {
  const appointments = await request(getAppointmentUrl());
  summaryTotal.textContent = `${appointments.length} 单`;

  if (appointments.length === 0) {
    appointmentList.innerHTML = '<div class="empty">暂无符合条件的预约单</div>';
    return;
  }

  appointmentList.innerHTML = appointments.map(renderAppointment).join("");
}

function renderStars(rating, size = "") {
  const full = "★";
  const empty = "☆";
  const safe = Math.max(0, Math.min(5, Number(rating) || 0));
  let html = '<span class="stars' + (size ? " " + size : "") + '">';
  for (let i = 1; i <= 5; i++) {
    html += '<span class="star-icon' + (i <= safe ? " filled" : "") + '">' + (i <= safe ? full : empty) + "</span>";
  }
  html += "</span>";
  if (safe > 0) {
    html += ' <span class="rating-num">' + safe + '.0</span>';
  }
  return html;
}

function renderReviewBlock(review) {
  if (!review) return "";
  const date = new Date(review.createdAt);
  const dateStr = date.toLocaleString("zh-CN", { hour12: false });
  return `
    <div class="review-block">
      <div class="review-header">
        <strong>客户评价</strong>
        ${renderStars(review.rating)}
      </div>
      ${review.comment ? `<p class="review-comment">${escapeHtml(review.comment)}</p>` : ""}
      <div class="review-time">${dateStr}</div>
    </div>
  `;
}

function escapeHtml(str) {
  const div = document.createElement("div");
  div.textContent = String(str == null ? "" : str);
  return div.innerHTML;
}

function renderAppointment(item) {
  const statusClass = item.status === "pending" || item.status === "completed" || item.status === "cancelled"
    ? item.status
    : "";
  const amount = Number(item.estimatedAmount || 0);

  return `
    <article class="appointment-card" data-id="${item.id}">
      <div class="card-top">
        <div>
          <h3>${escapeHtml(item.customerName)} · ${escapeHtml(item.categoryName)}</h3>
          <p>${escapeHtml(item.itemDescription)}</p>
        </div>
        <span class="badge ${statusClass}">${escapeHtml(item.statusName)}</span>
      </div>
      <div class="meta">
        <p><strong>联系信息</strong>${escapeHtml(item.phone)}<br>${escapeHtml(item.address)}</p>
        <p><strong>预约时间</strong>${escapeHtml(item.preferredDate)}<br>${escapeHtml(item.preferredTime)}</p>
        <p><strong>处理信息</strong>${escapeHtml(item.recyclerName) || "未派单"}<br>估价 ${amount.toFixed(2)} 元</p>
      </div>
      <div class="card-actions">
        <select data-role="status">
          ${statusOptions.map(([value, label]) => `<option value="${value}" ${item.status === value ? "selected" : ""}>${label}</option>`).join("")}
        </select>
        <input data-role="recyclerName" value="${escapeHtml(item.recyclerName) || ""}" placeholder="回收师傅">
        <input data-role="estimatedAmount" type="number" min="0" step="1" value="${amount}" placeholder="估价">
        <button type="button" data-role="save">保存</button>
      </div>
      ${item.note ? `<p class="message">${escapeHtml(item.note)}</p>` : ""}
      ${renderReviewBlock(item.review)}
    </article>
  `;
}

function renderUserAppointment(item) {
  const amount = Number(item.estimatedAmount || 0);
  let actionHtml = "";
  if (item.status === "completed") {
    if (item.review) {
      actionHtml = `<span class="review-done">已评价</span>`;
    } else {
      actionHtml = `<button type="button" class="btn-review" data-role="openReview" data-id="${item.id}">去评价</button>`;
    }
  }

  return `
    <div class="user-appt-card" data-id="${item.id}">
      <div class="user-appt-head">
        <div>
          <strong>${escapeHtml(item.categoryName)}</strong>
          <small>${escapeHtml(item.preferredDate)} ${escapeHtml(item.preferredTime)}</small>
        </div>
        <span class="badge ${item.status}">${escapeHtml(item.statusName)}</span>
      </div>
      <p class="user-appt-desc">${escapeHtml(item.itemDescription)}</p>
      <p class="user-appt-meta">师傅：${escapeHtml(item.recyclerName) || "未派单"} · 估价 ${amount.toFixed(2)} 元</p>
      ${item.review ? renderReviewBlock(item.review) : ""}
      ${actionHtml ? `<div class="user-appt-action">${actionHtml}</div>` : ""}
    </div>
  `;
}

function showFormMessage(text, isError = false) {
  formMessage.textContent = text;
  formMessage.classList.toggle("error", isError);
}

function showReviewModalMessage(text, isError = false) {
  reviewModalMessage.textContent = text;
  reviewModalMessage.classList.toggle("error", isError);
}

bookingForm.addEventListener("submit", async event => {
  event.preventDefault();
  showFormMessage("正在提交...");

  const payload = Object.fromEntries(new FormData(bookingForm).entries());
  try {
    await request(api.appointments, {
      method: "POST",
      body: JSON.stringify(payload)
    });
    bookingForm.reset();
    const today = new Date().toISOString().slice(0, 10);
    bookingForm.elements.preferredDate.min = today;
    bookingForm.elements.preferredDate.value = today;
    showFormMessage("预约已提交，平台会尽快确认。");
    await loadAppointments();
  } catch (error) {
    showFormMessage(error.message, true);
  }
});

appointmentList.addEventListener("click", async event => {
  const button = event.target.closest('[data-role="save"]');
  if (!button) {
    return;
  }

  const card = button.closest(".appointment-card");
  const id = card.dataset.id;
  const payload = {
    status: card.querySelector('[data-role="status"]').value,
    recyclerName: card.querySelector('[data-role="recyclerName"]').value,
    estimatedAmount: card.querySelector('[data-role="estimatedAmount"]').value
  };

  button.disabled = true;
  button.textContent = "保存中";

  try {
    await request(`${api.appointments}/${encodeURIComponent(id)}`, {
      method: "PATCH",
      body: JSON.stringify(payload)
    });
    await loadAppointments();
  } catch (error) {
    alert(error.message);
  } finally {
    button.disabled = false;
    button.textContent = "保存";
  }
});

statusFilter.addEventListener("change", loadAppointments);
keywordInput.addEventListener("input", () => {
  window.clearTimeout(keywordInput.searchTimer);
  keywordInput.searchTimer = window.setTimeout(loadAppointments, 250);
});

reviewQuery.addEventListener("submit", async event => {
  event.preventDefault();
  const phone = reviewQuery.elements.queryPhone.value.trim();
  if (!phone) {
    userAppointmentList.innerHTML = '<div class="empty">请输入手机号查询您的预约</div>';
    return;
  }
  await loadUserAppointments(phone);
});

async function loadUserAppointments(phone) {
  try {
    const all = await request(`${api.appointments}`);
    const matched = all.filter(item => item.phone === phone).sort((a, b) => b.createdAt.localeCompare(a.createdAt));
    if (matched.length === 0) {
      userAppointmentList.innerHTML = '<div class="empty">该手机号暂无预约记录</div>';
      return;
    }
    userAppointmentList.innerHTML = matched.map(renderUserAppointment).join("");
  } catch (error) {
    userAppointmentList.innerHTML = `<div class="empty">${error.message}</div>`;
  }
}

userAppointmentList.addEventListener("click", event => {
  const btn = event.target.closest('[data-role="openReview"]');
  if (!btn) return;
  const id = btn.dataset.id;
  openReviewModal(id);
});

function openReviewModal(appointmentId) {
  currentReviewAppointmentId = appointmentId;

  const info = userAppointmentList.querySelector(`[data-id="${appointmentId}"] strong`)?.textContent || "";
  reviewModalAppointment.textContent = `预约单号：${appointmentId}`;
  setRating(0);
  commentInput.value = "";
  showReviewModalMessage("");
  reviewModal.classList.add("show");
  reviewModal.setAttribute("aria-hidden", "false");
  submitReviewBtn.disabled = false;
  submitReviewBtn.textContent = "提交评价";
}

function closeReviewModal() {
  reviewModal.classList.remove("show");
  reviewModal.setAttribute("aria-hidden", "true");
  currentReviewAppointmentId = null;
}

cancelReviewBtn.addEventListener("click", closeReviewModal);
modalMask.addEventListener("click", closeReviewModal);
document.addEventListener("keydown", event => {
  if (event.key === "Escape" && reviewModal.classList.contains("show")) {
    closeReviewModal();
  }
});

function setRating(value) {
  ratingInput.value = value;
  starRating.querySelectorAll(".star").forEach(star => {
    const v = Number(star.dataset.value);
    star.classList.toggle("active", v <= value);
    star.classList.toggle("hover", false);
  });
}

starRating.addEventListener("click", event => {
  const star = event.target.closest(".star");
  if (!star) return;
  setRating(Number(star.dataset.value));
});

starRating.addEventListener("mouseover", event => {
  const star = event.target.closest(".star");
  if (!star) return;
  const value = Number(star.dataset.value);
  starRating.querySelectorAll(".star").forEach(s => {
    s.classList.toggle("hover", Number(s.dataset.value) <= value);
  });
});

starRating.addEventListener("mouseleave", () => {
  const current = Number(ratingInput.value);
  starRating.querySelectorAll(".star").forEach(star => {
    star.classList.remove("hover", false);
    star.classList.toggle("active", Number(star.dataset.value) <= current);
  });
});

submitReviewBtn.addEventListener("click", async () => {
  if (!currentReviewAppointmentId) return;
  const rating = Number(ratingInput.value);
  if (!rating || rating < 1 || rating > 5) {
    showReviewModalMessage("请选择 1 至 5 星评分", true);
    return;
  }

  submitReviewBtn.disabled = true;
  submitReviewBtn.textContent = "提交中...";
  showReviewModalMessage("");

  try {
    const updated = await request(`${api.appointments}/${encodeURIComponent(currentReviewAppointmentId)}/review`, {
      method: "POST",
      body: JSON.stringify({
        rating,
        comment: commentInput.value
      })
    });
    closeReviewModal();
    const phone = reviewQuery.elements.queryPhone.value.trim();
    if (phone) await loadUserAppointments(phone);
    await loadAppointments();
  } catch (error) {
    showReviewModalMessage(error.message, true);
  } finally {
    submitReviewBtn.disabled = false;
    submitReviewBtn.textContent = "提交评价";
  }
});

async function bootstrap() {
  const today = new Date().toISOString().slice(0, 10);
  bookingForm.elements.preferredDate.min = today;
  bookingForm.elements.preferredDate.value = today;
  await loadCategories();
  await loadAppointments();
  userAppointmentList.innerHTML = '<div class="empty">请输入手机号查询您的预约</div>';
}

bootstrap().catch(error => {
  appointmentList.innerHTML = `<div class="empty">${error.message}</div>`;
});
