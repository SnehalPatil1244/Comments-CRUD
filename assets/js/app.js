const cl = console.log;

const commentForm = document.getElementById('commentForm')
const fullnamecontrol = document.getElementById('fullname')
const usernamecontrol = document.getElementById('username')
const commentcontrol = document.getElementById('comment')
const likescontrol = document.getElementById('likes')
const addcommentbtn = document.getElementById('addcommentbtn')
const updatecommentbtn = document.getElementById('updatecommentbtn')
const commentContainer = document.getElementById('commentContainer')
const spinner = document.getElementById('spinner')


const BASE_URL = `https://dummyjson.com`
const COMMENTS_URL = `https://dummyjson.com/comments`

function snackbar(Msg, icon) {
    Swal.fire({
        title: Msg,
        icon: icon,
        timer: 3000
    })
}

function togglespinner() {
    spinner.classList.toggle('d-none')
}
//generic function

function MakeApiCall(method_name, apiurl, msgbody = null, cbfunc) {
    togglespinner()
    let xhr = new XMLHttpRequest()
    xhr.open(method_name, apiurl, true)
    xhr.setRequestHeader("Content-Type", "application/json")
    xhr.send(msgbody)
    xhr.onload = function () {
        if (xhr.status >= 200 && xhr.status <= 299) {
            let res = JSON.parse(xhr.response)
            cl(res)
            if (method_name === "POST") {
                let CommentArr = { ...JSON.parse(msgbody), ...res }
                return cbfunc(CommentArr)

            }
            if (method_name === "PATCH") {
                return cbfunc(JSON.parse(msgbody))

            }
            cbfunc(res)
        } else {
            togglespinner()
            snackbar(`something Went Wrong !!!`, 'error')
        }
    }
}

function createcommentscards(arr) {
    let commentArr = arr.comments
    let result = '';
    for (let i = commentArr.length - 1; i >= 0; i--) {
        result += `
                        <div class="col-md-4 mb-4" id="${commentArr[i].id}">
                        <div class="card shadow comment-card h-100">
                        <div class="card-body">
                        <h5>${commentArr[i].user.fullName}</h5>
                            <p class="text-muted">@${commentArr[i].user.username}</p>
                            <p>${commentArr[i].body}</p>
                            <hr>
                            <p>👍 Likes : ${commentArr[i].likes}</p>
                            </div>

                                <div class="card-footer d-flex justify-content-between">
                                        <button onclick="onEdit(this)" class="btn btn-outline-primary btn-sm">Edit</button>
                                        <button onclick="onRemove(this)" class="btn btn-outline-danger btn-sm">Remove</button>
                                        </div>
                            
                                </div>
                                </div>`
    }
    commentContainer.innerHTML = result;
    togglespinner()
}
MakeApiCall("GET", COMMENTS_URL, null, createcommentscards)


//create


function oncommentsubmit(eve) {
    eve.preventDefault()
    let comment_obj = {
        fullName: fullnamecontrol.value,
        username: usernamecontrol.value,
        body: commentcontrol.value,
        postId: 242,
        likes: Number(likescontrol.value),
        userId: 105
    }
    commentForm.reset()

    MakeApiCall("POST", `${BASE_URL}/comments/add`, JSON.stringify(comment_obj), commentsubmit)
}

function commentsubmit(obj) {
    let col = document.createElement('div')
    col.className = 'col-md-4 mb-4'
    col.id = obj.id
    col.innerHTML = `
                <div class="card shadow comment-card h-100">
                                <div class="card-body">
                                <h5>${obj.fullName}</h5>
                                    <p class="text-muted">@${obj.username}</p>
                                    <p>${obj.body}</p>
                                    <hr>
                                    <p>👍 Likes : ${obj.likes}</p>
                                    </div>

                                        <div class="card-footer d-flex justify-content-between">
                                                <button onclick="onEdit(this)" class="btn btn-outline-primary btn-sm">Edit</button>
                                                <button onclick="onRemove(this)" class="btn btn-outline-danger btn-sm">Remove</button>
                                                </div>
                                    
                                        </div`
    commentContainer.prepend(col)
    togglespinner()
    snackbar(`The New comment Is Added Successfully !!`, 'success')

}
//edit

function onEdit(ele) {
    let EDIT_ID = ele.closest('.col-md-4').id
    localStorage.setItem('EDIT_ID', EDIT_ID)
    let EDIT_URL = `${BASE_URL}/comments/${EDIT_ID}`

    MakeApiCall("GET", EDIT_URL, null, patchdata)

    function patchdata(obj) {
        fullnamecontrol.value = obj.user.fullName
        usernamecontrol.value = obj.user.username
        commentcontrol.value = obj.body
        likescontrol.value = obj.likes

        updatecommentbtn.classList.remove('d-none')
        addcommentbtn.classList.add('d-none')

        togglespinner()
    }

}

function onupdatecomment() {
    let UPDATE_ID = localStorage.getItem('EDIT_ID')
    let UPDATE_URL = `${BASE_URL}/comments/${UPDATE_ID}`
    let UPDATED_OBJ = {
        fullName: fullnamecontrol.value,
        username: usernamecontrol.value,
        body: commentcontrol.value,
        postId: 242,
        likes: Number(likescontrol.value),
        userId: 105

    }
    MakeApiCall("PATCH", UPDATE_URL, JSON.stringify(UPDATED_OBJ), updatecomment)

    function updatecomment(obj) {
        let col = document.getElementById(UPDATE_ID)
        col.innerHTML = ` <div class="card shadow comment-card h-100">
                    <div class="card-body">
                    <h5>${obj.fullName}</h5>
                        <p class="text-muted">@${obj.username}</p>
                        <p>${obj.body}</p>
                        <hr>
                        <p>👍 Likes : ${obj.likes}</p>
                        </div>

                            <div class="card-footer d-flex justify-content-between">
                                    <button onclick="onEdit(this)" class="btn btn-outline-primary btn-sm">Edit</button>
                                    <button onclick="onRemove(this)" class="btn btn-outline-danger btn-sm">Remove</button>
                                    </div>
                        
                            </div>`

        commentForm.reset()

        updatecommentbtn.classList.add('d-none')
        addcommentbtn.classList.remove('d-none')

        togglespinner()
        snackbar(`The comment is Updated Successfully !!!`, 'success')
    }
}

function onRemove(ele) {
    let REMOVE_ID = ele.closest('.col-md-4').id
    localStorage.setItem('REMOVE_ID', REMOVE_ID)

    Swal.fire({
        title: "Are You Sure Do You Want To Delete This?",
        showCancelButton: true,
        confirmButtonText: "remove",

    }).then((result) => {
        if (result.isConfirmed) {
            let REMOVE_URL = `${BASE_URL}/comments/${REMOVE_ID}`

            MakeApiCall("DELETE", REMOVE_URL, null, deletecard)

        }
    });

    function deletecard() {
        let REMOVE_ID = localStorage.getItem('REMOVE_ID')
        localStorage.removeItem(REMOVE_ID)
        let card = document.getElementById(REMOVE_ID)
        card.remove()
        togglespinner()
        snackbar(`The Given comment Is Deleted Successfully !!!`, 'success')
    }

}

commentForm.addEventListener('submit', oncommentsubmit)
updatecommentbtn.addEventListener('click', onupdatecomment)
