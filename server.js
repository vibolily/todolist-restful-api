const http = require('http');
const { v4: uuidv4 } = require('uuid');
const errorHandle = require('./errorHandle');
const todos = [];

const requestListener = function (req, res) {
  const headers = {
    'Access-Control-Allow-Headers': 'Content-Type, Authorization, Content-Length, X-Requested-With',
    'Access-Control-Allow-Origin': '*',
    'Access-Control-Allow-Methods': 'PATCH, POST, GET,OPTIONS,DELETE',
    'Content-Type': 'application/json'
  };
  let body = "";
  req.on("data", (chunk) => {
    // console.log(chunk);
    body += chunk;
  });

  if (req.url === "/todos" && req.method === "GET") {
    res.writeHead(200, headers);
    res.write(JSON.stringify({ 
        "status": "success",
        "data": todos
    }));
    res.end();
  }else if (req.url === "/todos" && req.method === "POST") {
    req.on("end", () => {
        try{
             const title = JSON.parse(body).title;
             if(title != undefined && title.trim() !== ""){
                const todo = {
                    "title": title,
                    "id": uuidv4()
                };
                todos.push(todo);
                // console.log(todo);
                // console.log(title);
                res.writeHead(200, headers);
                res.write(JSON.stringify({ 
                    "status": "success",
                    "data": todos
                }));
                res.end();
             }else{
                errorHandle(res);
             }  

        } catch (error) {
            errorHandle(res);
            // console.log(error, "程式錯誤");
        };
    });
  }else if (req.url === "/todos" && req.method === "DELETE") {
    //全部刪除
    todos.length = 0;
    res.writeHead(200, headers);
    res.write(JSON.stringify({ 
        "status": "success",
        "data": todos,
        // "deletedId": "yes"
    }));
    res.end();
  }else if (req.url.startsWith("/todos/") && req.method === "DELETE") {
    //單筆刪除
    const id = req.url.split("/").pop();
    const index = todos.findIndex((element) => element.id === id);
    // console.log(id, index);
    if (index !== -1) {
      todos.splice(index, 1);
      res.writeHead(200, headers);
      res.write(JSON.stringify({ 
         "status": "success",
         "data": todos,
      }));
      res.end();
    }else {
        errorHandle(res);
    }
  }else if (req.url.startsWith("/todos/") && req.method === "PATCH") {
    req.on("end", () => {
        try{
            const todo = JSON.parse(body).title;
            const id = req.url.split("/").pop();
            // console.log(todo, id);
            // res.end();
            const index = todos.findIndex((element) => element.id === id);
            if (todo != undefined && index !== -1 && todo.trim() !== "") {
                todos[index].title = todo;
                res.writeHead(200, headers);
                res.write(JSON.stringify({ 
                    "status": "success",
                    "data": todos
                }));
                res.end();
            }else {
                errorHandle(res);
            }
        }catch (error) {
            errorHandle(res);
        }
    });
  }else if (req.url === "/todos" && req.method === "OPTIONS") {
    //支援跨網域
    res.writeHead(200, headers);
    res.write(JSON.stringify({ 
        "status": "success",
        "data": todos
    }));
    res.end();
  }else {
    res.writeHead(404, headers);
    res.write(JSON.stringify({
        "status": "error",
        "message": "無此網站路由"
    }));
    res.end();
  }
}

const server = http.createServer(requestListener);
server.listen(process.env.PORT || 3002);