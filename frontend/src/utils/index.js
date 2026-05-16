import { toast } from 'frappe-ui'

/**
 * Tentukan posisi toast adaptif: di mobile tampilkan di atas (top-right) agar tidak
 * tertutup BottomNav; di desktop tampilkan di kanan bawah.
 */
function defaultPosition() {
  if (typeof window !== 'undefined' && window.innerWidth < 768) {
    return 'top-right'
  }
  return 'bottom-right'
}

/**
 * Helper toast generik (backwards-compat). Selalu menerapkan posisi default
 * adaptif kecuali di-override via `options.position`.
 */
export function createToast(options = {}) {
  toast({
    position: defaultPosition(),
    ...options,
  })
}

export function successToast(title, options = {}) {
  toast({
    position: defaultPosition(),
    title: title || 'Berhasil',
    icon: 'check',
    iconClasses: 'text-green-600',
    ...options,
  })
}

export function errorToast(title, options = {}) {
  toast({
    position: defaultPosition(),
    title: title || 'Terjadi kesalahan',
    icon: 'x',
    iconClasses: 'text-red-600',
    ...options,
  })
}

export function infoToast(title, options = {}) {
  toast({
    position: defaultPosition(),
    title: title || 'Informasi',
    icon: 'info',
    iconClasses: 'text-primary-600',
    ...options,
  })
}

/**
 * Mengembalikan array tanggal Date untuk grid kalender bulan pada (month, year),
 * termasuk padding tanggal bulan sebelumnya & berikutnya hingga 42 sel (6 minggu x 7 hari).
 */
export function getCalendarDates(month = 0, year = 0) {
  let daysInMonth = [31, 28, 31, 30, 31, 30, 31, 31, 30, 31, 30, 31]
  let firstDay = new Date(year, month, 1)
  let leftPadding = firstDay.getDay()
  let datesInCurrentMonth = getCurrentMonthDates(firstDay)
  let datesInPreviousMonth = getBeforeDates(firstDay, leftPadding)
  let datesTillNow = [...datesInPreviousMonth, ...datesInCurrentMonth]
  let datesInNextMonth = getNextMonthDates(datesTillNow)
  let allDates = [...datesTillNow, ...datesInNextMonth]
  return allDates

  function getCurrentMonthDates(date) {
    let m = date.getMonth()
    if (m === 1 && isLeapYear(date)) {
      daysInMonth[m] = 29
    }
    let numberOfDays = daysInMonth[m] + 1
    return getDatesAfter(date, 1, numberOfDays)
  }

  function getBeforeDates(firstDay, leftPadding) {
    let allDates = getDatesAfter(firstDay, 0, leftPadding, -1)
    return allDates.reverse()
  }

  function getNextMonthDates(currentAndPreviousMonthDates) {
    let lengthOfDates = currentAndPreviousMonthDates.length
    let lastDate = currentAndPreviousMonthDates[lengthOfDates - 1]
    let diff = 42 - lengthOfDates + 1
    return getDatesAfter(lastDate, 1, diff, 1, true)
  }

  function getDatesAfter(
    date,
    startIndex,
    counter,
    stepper = 1,
    getNextMonthDates = false
  ) {
    let allDates = []
    for (let index = startIndex; index < counter; index++) {
      let tempDate = new Date(
        date.getFullYear(),
        getNextMonthDates ? date.getMonth() + 1 : date.getMonth(),
        index * stepper
      )
      allDates.push(tempDate)
    }
    return allDates
  }

  function isLeapYear(date) {
    let year = date.getFullYear()
    return year % 400 === 0 || (year % 100 !== 0 && year % 4 === 0)
  }
}

export function groupBy(obj, fn) {
  if (typeof fn !== 'function') throw new Error(`${fn} should be a function`)
  return Object.keys(obj).reduce((acc, key) => {
    const group = fn(obj[key])
    if (!acc[group]) acc[group] = []
    acc[group].push(obj[key])
    return acc
  }, {})
}
