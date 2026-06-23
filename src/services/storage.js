import AsyncStorage from "@react-native-async-storage/async-storage";

export const saveBusinessDetails = async (data) => {
  try {
    await AsyncStorage.setItem(
      "BUSINESS_DETAILS",
      JSON.stringify(data)
    );
  } catch (error) {
    console.log(error);
  }
};

export const getBusinessDetails = async () => {
  try {
    const data = await AsyncStorage.getItem(
      "BUSINESS_DETAILS"
    );

    return data ? JSON.parse(data) : null;
  } catch (error) {
    console.log(error);
    return null;
  }
};

export const clearBusinessDetails = async () => {
  try {
    await AsyncStorage.removeItem(
      "BUSINESS_DETAILS"
    );
  } catch (error) {
    console.log(error);
  }
};



// ===== Invoice Counter =====

export const getInvoiceCounter = async () => {
  const counter = await AsyncStorage.getItem(
    "INVOICE_COUNTER"
  );

  if (!counter) {
    await AsyncStorage.setItem(
      "INVOICE_COUNTER",
      "1"
    );

    return 1;
  }

  return Number(counter);
};

export const saveInvoiceCounter = async (
  counter
) => {
  try {
    await AsyncStorage.setItem(
      "INVOICE_COUNTER",
      counter.toString()
    );
  } catch (error) {
    console.log(error);
  }
};

// ===== Invoice History =====

export const saveInvoice = async (invoice) => {
  try {
    const oldInvoices = await AsyncStorage.getItem(
      "INVOICE_HISTORY"
    );

    const invoices = oldInvoices
      ? JSON.parse(oldInvoices)
      : [];

    invoices.unshift(invoice);

    await AsyncStorage.setItem(
      "INVOICE_HISTORY",
      JSON.stringify(invoices)
    );
  } catch (error) {
    console.log(error);
  }
};

export const getInvoices = async () => {
  try {
    const invoices = await AsyncStorage.getItem(
      "INVOICE_HISTORY"
    );

    return invoices
      ? JSON.parse(invoices)
      : [];
  } catch (error) {
    console.log(error);
    return [];
  }
};

export const deleteInvoice = async (id) => {
  try {
    const invoices = await getInvoices();

    const updated = invoices.filter(
      (item) => item.id !== id
    );

    await AsyncStorage.setItem(
      "INVOICE_HISTORY",
      JSON.stringify(updated)
    );
  } catch (error) {
    console.log(error);
  }
};

// -------- save qr code ========== 
export const saveBusinessQR = async (uri) => {
  try {
    await AsyncStorage.setItem(
      "BUSINESS_QR",
      uri
    );
  } catch (error) {
    console.log(error);
  }
};

export const getBusinessQR = async () => {
  try {
    return await AsyncStorage.getItem(
      "BUSINESS_QR"
    );
  } catch (error) {
    console.log(error);
    return null;
  }
};

// ==== user logout function ==== 
export const logoutUser = async () => {
  try {
    await AsyncStorage.clear();
  } catch (error) {
    console.log(error);
  }
};