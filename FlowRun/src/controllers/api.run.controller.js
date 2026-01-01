import axios from "axios";
export const apicontroller = async (req, res) => {
    const apiList = req.body;
    const results = []
    apiList.forEach(api => {
        try {
            const response = axios(
                {
                    method: api.method || 'GET',
                    url: api.url,
                    data: api.data || null,

                }
            )
            results.push({

                url: api.url,
                status: response.status,
                data: response.data
            }
            )

        } catch (error) {
            results.push({
                step: i + 1,
                url: api.url,
                status: error.response ? error.response.status : 'Failed',
                error: error.message
            });
            console.log(error);
            
        }
    });
    res.json({results}).status(200)

}