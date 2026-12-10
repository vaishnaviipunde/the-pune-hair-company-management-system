/**
 * The Pune Hair Company — Zero-Cost Google Sheets Backend (Google Apps Script)
 * Compatible with BOTH:
 *   1. Vanilla HTML/CSS/JS tphc/js/store.js ("createBooking" & "updateBooking")
 *   2. Next.js app ("createBooking" & "upsert")
 */

function _asPlainText(val) {
  var s = val === undefined || val === null ? "" : String(val);
  if (/^[+=@-]/.test(s)) {
    return "'" + s;
  }
  return s;
}

function _formatDateCell(val, tz) {
  if (val instanceof Date) {
    return Utilities.formatDate(val, tz, "yyyy-MM-dd");
  }
  return String(val || "").replace(/^'/, "");
}

function _toMinutes(val, tz) {
  if (val instanceof Date) {
    var hhmm = Utilities.formatDate(val, tz, "HH:mm");
    var p = hhmm.split(":");
    return Number(p[0] || 0) * 60 + Number(p[1] || 0);
  }
  var parts = String(val || "00:00").replace(/^'/, "").split(":");
  return Number(parts[0] || 0) * 60 + Number(parts[1] || 0);
}

function _minsToTime(totalMins) {
  var h = Math.floor(totalMins / 60);
  var m = totalMins % 60;
  return (h < 10 ? "0" : "") + h + ":" + (m < 10 ? "0" : "") + m;
}

function _jsonResponse(obj) {
  return ContentService.createTextOutput(JSON.stringify(obj)).setMimeType(
    ContentService.MimeType.JSON
  );
}

function doGet(e) {
  var ss = SpreadsheetApp.getActiveSpreadsheet();
  var tz = ss.getSpreadsheetTimeZone();
  var action = (e && e.parameter && e.parameter.action) || "getBookings";
  var sheetName = (e && e.parameter && e.parameter.sheet) || "Bookings";
  var sheet = ss.getSheetByName(sheetName);
  if (!sheet || sheet.getLastRow() < 2) {
    return _jsonResponse({ ok: true, bookings: [], data: [] });
  }

  var rows = sheet.getDataRange().getValues();
  var headers = rows[0];
  var records = rows.slice(1).map(function (r) {
    var obj = {};
    headers.forEach(function (h, i) {
      if (h === "Date" && r[i] instanceof Date) {
        obj[h] = _formatDateCell(r[i], tz);
      } else if ((h === "StartTime" || h === "EndTime") && r[i] instanceof Date) {
        obj[h] = Utilities.formatDate(r[i], tz, "HH:mm");
      } else {
        obj[h] = r[i];
      }
    });
    return obj;
  });

  if (action === "getBookings") {
    var branch = e && e.parameter && e.parameter.branch;
    var date = e && e.parameter && e.parameter.date;
    var filtered = records.filter(function (rec) {
      var bOk = !branch || String(rec.Branch).toLowerCase() === String(branch).toLowerCase();
      var dOk = !date || String(rec.Date) === String(date);
      return bOk && dOk;
    });
    return _jsonResponse({ ok: true, bookings: filtered });
  }

  return _jsonResponse({ ok: true, data: records });
}

function _normalizeBookingInput(data, tz) {
  var b = data.booking || data.payload || data;
  var isNew = data.action === "createBooking" || data.action === "addBooking";

  var startStr = String(data.time || b.time || b.startTime || "10:00").replace(/^'/, "");
  var startMins = _toMinutes(startStr, tz);
  var endStr = data.endTime || b.endTime;
  if (!endStr) {
    var dur = Number(b.mins || 60);
    endStr = _minsToTime(startMins + dur);
  }
  endStr = String(endStr).replace(/^'/, "");

  var servicesStr = "";
  if (typeof data.services === "string") {
    servicesStr = data.services;
  } else if (Array.isArray(b.services)) {
    servicesStr = b.services
      .map(function (s) {
        return typeof s === "string" ? s : s.name;
      })
      .join(", ");
  } else if (Array.isArray(b.serviceNames)) {
    servicesStr = b.serviceNames.join(", ");
  }

  return {
    isNew: isNew,
    bookingId: String(data.bookingId || b.id || ""),
    branch: String(data.branch || b.branch || b.branchId || ""),
    customerName: String(data.customerName || b.name || b.clientName || ""),
    phone: String(data.phone || b.phone || b.clientPhone || ""),
    stylistId: String(data.stylistId || b.stylistId || b.stylist || ""),
    stylistName: String(data.stylist || b.stylistName || b.stylist || ""),
    services: servicesStr,
    date: _formatDateCell(data.date || b.date, tz),
    startTime: startStr,
    endTime: endStr,
    startMins: startMins,
    endMins: _toMinutes(endStr, tz),
    total: data.total !== undefined ? Number(data.total) : b.total !== undefined ? Number(b.total) : b.totalAmount !== undefined ? Number(b.totalAmount) : undefined,
    status: data.status || b.status || "Booked"
  };
}

function doPost(e) {
  var lock = LockService.getScriptLock();
  lock.waitLock(10000);

  try {
    var ss = SpreadsheetApp.getActiveSpreadsheet();
    var tz = ss.getSpreadsheetTimeZone();
    var data = JSON.parse(e.postData.contents);
    var sheetName = data.sheet || "Bookings";
    var sheet = ss.getSheetByName(sheetName) || ss.insertSheet(sheetName);

    if (sheetName === "Bookings") {
      if (sheet.getLastRow() === 0) {
        sheet.appendRow([
          "Timestamp",
          "BookingID",
          "Branch",
          "CustomerName",
          "Phone",
          "StylistID",
          "Stylist",
          "Services",
          "Date",
          "StartTime",
          "EndTime",
          "TotalINR",
          "Status"
        ]);
      }

      var nb = _normalizeBookingInput(data, tz);
      var rows = sheet.getDataRange().getValues();
      var existingRow = -1;

      for (var i = 1; i < rows.length; i++) {
        var rowBookingId = String(rows[i][1]);
        if (nb.bookingId && rowBookingId === nb.bookingId) {
          existingRow = i + 1;
          break;
        }
        if (nb.isNew) {
          var rowBranch = String(rows[i][2]).toLowerCase();
          var rowStylistId = String(rows[i][5]);
          var rowStylist = String(rows[i][6]);
          var rowDate = _formatDateCell(rows[i][8], tz);
          var rowStatus = String(rows[i][12]).toLowerCase();
          var sameStylist =
            (nb.stylistId && rowStylistId === nb.stylistId) || rowStylist === nb.stylistName;

          if (
            rowBranch === nb.branch.toLowerCase() &&
            sameStylist &&
            rowDate === nb.date &&
            rowStatus !== "cancelled" &&
            rowStatus !== "no-show"
          ) {
            var aStart = _toMinutes(rows[i][9], tz);
            var aEnd = _toMinutes(rows[i][10], tz);
            if (nb.startMins < aEnd && nb.endMins > aStart) {
              return _jsonResponse({ ok: false, error: "SLOT_TAKEN" });
            }
          }
        }
      }

      // Partial update (e.g. updateBooking with only {bookingId, status, total}) preserves cols 1-11
      if (data.action === "updateBooking" && existingRow > 0) {
        if (nb.total !== undefined && !isNaN(nb.total)) {
          sheet.getRange(existingRow, 12).setValue(nb.total);
        }
        if (nb.status) {
          sheet.getRange(existingRow, 13).setValue(String(nb.status));
        }
        return _jsonResponse({ ok: true, success: true, bookingId: nb.bookingId });
      }

      var bookingRow = [
        new Date(),
        nb.bookingId,
        nb.branch,
        nb.customerName,
        _asPlainText(nb.phone),
        nb.stylistId,
        nb.stylistName,
        nb.services,
        "'" + nb.date,
        "'" + nb.startTime,
        "'" + nb.endTime,
        nb.total !== undefined && !isNaN(nb.total) ? nb.total : 0,
        String(nb.status || "Booked")
      ];

      if (existingRow > 0) {
        sheet.getRange(existingRow, 1, 1, bookingRow.length).setValues([bookingRow]);
      } else {
        sheet.appendRow(bookingRow);
      }

      return _jsonResponse({ ok: true, success: true, bookingId: nb.bookingId });
    }

    // Upsert by id for Clients, Inventory, etc.
    var payload = data.payload || data;
    var keys = Object.keys(payload);
    if (sheet.getLastRow() === 0) {
      sheet.appendRow(keys);
    }
    var headers = sheet.getRange(1, 1, 1, sheet.getLastColumn()).getValues()[0];
    var genericRow = headers.map(function (h) {
      var val = payload[h];
      if (typeof val === "object" && val !== null) {
        return JSON.stringify(val);
      }
      if (val === undefined || val === null) {
        return "";
      }
      if (h === "phone" || h === "lastVisitDate" || h === "createdAt") {
        return _asPlainText(val);
      }
      return val;
    });

    var idCol = headers.indexOf("id");
    var foundRow = -1;
    if (idCol !== -1 && payload.id) {
      var allRows = sheet.getDataRange().getValues();
      for (var r = 1; r < allRows.length; r++) {
        if (String(allRows[r][idCol]) === String(payload.id)) {
          foundRow = r + 1;
          break;
        }
      }
    }

    if (foundRow > 0) {
      sheet.getRange(foundRow, 1, 1, genericRow.length).setValues([genericRow]);
    } else {
      sheet.appendRow(genericRow);
    }

    return _jsonResponse({ ok: true, success: true });
  } catch (err) {
    return _jsonResponse({ ok: false, error: err.message });
  } finally {
    lock.releaseLock();
  }
}
