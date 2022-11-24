function diffMinutes(date1, date2) {
    const dif = date2.getTime() - date1.getTime()
    return Math.round( dif / 60000); // Can use Math.floor or Math.ceil depends up to you
}

module.exports = {
    diffMinutes
}