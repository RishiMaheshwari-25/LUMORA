import axios from "axios"
import {tool} from "langchain"
import * as z from "zod";

const sandboxId = "01a25442-6d27-7373-8114-2bba19df03cb";

const api = axios.create({
    baseURL: "http://localhost",
    headers: { Host: `${sandboxId}.agent.localhost` },
    timeout: 10000
});

export const listFiles=tool(
    async({})=>{
        console.log("==============")
        console.log("using list file tools")
        console.log("==============")
        const response=await api.get("/list-files")
           console.log("==============")
        console.log("response  list file tools",response.data)
        console.log("==============")
        return JSON.stringify(response.data.files);

    },
    {
        name:"list_files",
        description:"List all the files in the project directory. This is useful for understanding what files are available to work with.",
        schema:z.object({})
    }
)
export const readFiles=tool(
    async({files=[]})=>{
        console.log("=============")
         console.log("using reading  file tools",files)
         console.log("==============")
        const response=await api.get("/read-files", { params: { files: files.join(",") } });
           console.log("==============")
        console.log("response read file tools",response.data)
        console.log("==============")
        return JSON.stringify(response.data);
    },
     {
        name: "read_files",
        description: "Read the contents of specified files. This is useful for understanding the content of files that are relevant to the task at hand.",
        schema: z.object({
            files: z.array(z.string()).describe("The list of files absolute paths to read. These should be files that were listed using the list_files tool or created later")
        })
    }
)
export const updateFiles=tool(
    async({files})=>{
        console.log("==============")
         console.log("using updating file tools",files)
         console.log("==============")
        const response=await api.patch("/update-files", { updates: files });
           console.log("==============")
        console.log("response of update file tools",response.data)
        console.log("==============")
         return JSON.stringify(response.data.results)
    },
    {
        name: "update_files",
        description: "Update the contents of specified files. This is useful for making changes to files based on the requirements of the task at hand. this tool can also use to create new files by providing a new file name in the file field and the content to be added in the content field.",
        schema: z.object({
            files: z.array(z.object({
                file: z.string().describe("The absolute path of the file to update"),
                content: z.string().describe("The new content for the file, the content should support json format.")
            })).describe("The list of files to update and their new contents")
        })
    }
   
)
