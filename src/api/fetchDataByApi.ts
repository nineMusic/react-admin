import apiClient from "@/api/apiClient";

type ApiClientType = 'json' | 'xform' | 'formData'

export function fetchDataByApi(api: string, params: Record<string, any>, type: ApiClientType = 'json') {
    // let contentType = 'application/x-www-form-urlencoded;charset=UTF-8'
    let contentType = 'application/json;charset=UTF-8'
    const filteredParams = Object.fromEntries(
        Object.entries(params).filter(([key, value]) => value !== undefined && value !== null)
    );

    let sendData: string | Record<string, any> = JSON.stringify(filteredParams)


    if (type === 'xform') {
        contentType = 'application/x-www-form-urlencoded;charset=UTF-8'
        const formData = new FormData();
        Object.entries(filteredParams).forEach(([key, value]) => {
            formData.append(key, value);
        });
        sendData = formData
    }

    return apiClient.post({
        url: api,
        data: sendData,
        headers: {
            'Accept': '*/*',
            "Content-Type": contentType,
        },
    });
}
