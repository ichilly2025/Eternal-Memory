import CryptoJS from 'crypto-js'

export function encryptData(data, password) {
  return CryptoJS.AES.encrypt(data, password).toString()
}

export function decryptData(encryptedData, password) {
  const bytes = CryptoJS.AES.decrypt(encryptedData, password)
  return bytes.toString(CryptoJS.enc.Utf8)
}
