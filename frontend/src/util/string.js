export const isStringEmpty = (str) => {
    if(str === null || str === undefined || str === '')
        return true;
    else return false;
}

export const joinArrayToFormString = (data) => {
    return data.join(' ');
}