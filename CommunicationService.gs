/**
 * Communication Service Module
 * Handles internal communication wall (Facebook-like)
 */

/**
 * Create post
 */
function createPost(postData) {
  try {
    const userEmail = getCurrentUserEmail();
    const userInfo = getUserInfo(userEmail);
    
    if (!userInfo) {
      return errorResponse('User not authenticated');
    }
    
    if (!postData.content || postData.content.trim() === '') {
      return errorResponse('Post content is required');
    }
    
    const sheet = getSheet(CONFIG.COMMUNICATION_SHEET);
    
    // Generate Post ID
    const postId = generateUniqueId('POST');
    
    // Handle file attachments
    let attachments = '';
    if (postData.attachments && Array.isArray(postData.attachments)) {
      const uploadedFiles = [];
      postData.attachments.forEach(file => {
        if (file.blob && file.name) {
          const uploadResult = uploadFileToDrive(file.blob, file.name);
          if (uploadResult.success) {
            uploadedFiles.push({
              name: uploadResult.fileName,
              url: uploadResult.fileUrl,
              id: uploadResult.fileId
            });
          }
        }
      });
      attachments = JSON.stringify(uploadedFiles);
    }
    
    // Prepare post data
    const post = {
      'Post ID': postId,
      'Parent ID': '', // Empty for top-level posts
      'Author Email': userEmail,
      'Author Name': userInfo.fullName,
      'Content': sanitizeInput(postData.content),
      'Attachments': attachments,
      'Likes': '[]', // JSON array of user emails
      'Type': 'post',
      'Status': 'active',
      'Created At': new Date(),
      'Updated At': new Date(),
      'Deleted At': '',
      'Deleted By': ''
    };
    
    // Append to sheet
    appendRowToSheet(sheet, post);
    
    // Log audit
    logAudit(
      userEmail,
      CONFIG.AUDIT_ACTIONS.CREATE_POST,
      'Communication Post',
      postId,
      'Created new post'
    );
    
    return successResponse({
      postId: postId,
      createdAt: post['Created At']
    }, 'Post created successfully');
    
  } catch (error) {
    logError(error, 'createPost');
    return errorResponse('Failed to create post', error.message);
  }
}

/**
 * Create comment
 */
function createComment(parentPostId, commentData) {
  try {
    const userEmail = getCurrentUserEmail();
    const userInfo = getUserInfo(userEmail);
    
    if (!userInfo) {
      return errorResponse('User not authenticated');
    }
    
    if (!commentData.content || commentData.content.trim() === '') {
      return errorResponse('Comment content is required');
    }
    
    // Check if parent post exists
    const sheet = getSheet(CONFIG.COMMUNICATION_SHEET);
    const idCol = getColumnIndex(sheet, 'Post ID');
    const parentPost = getRowById(sheet, idCol, parentPostId);
    
    if (!parentPost || parentPost.Status !== 'active') {
      return errorResponse('Parent post not found or inactive');
    }
    
    // Generate Comment ID
    const commentId = generateUniqueId('CMT');
    
    // Prepare comment data
    const comment = {
      'Post ID': commentId,
      'Parent ID': parentPostId,
      'Author Email': userEmail,
      'Author Name': userInfo.fullName,
      'Content': sanitizeInput(commentData.content),
      'Attachments': '',
      'Likes': '[]',
      'Type': 'comment',
      'Status': 'active',
      'Created At': new Date(),
      'Updated At': new Date(),
      'Deleted At': '',
      'Deleted By': ''
    };
    
    // Append to sheet
    appendRowToSheet(sheet, comment);
    
    return successResponse({
      commentId: commentId,
      createdAt: comment['Created At']
    }, 'Comment added successfully');
    
  } catch (error) {
    logError(error, 'createComment');
    return errorResponse('Failed to create comment', error.message);
  }
}

/**
 * Get posts with comments
 */
function getPosts(filters = {}) {
  try {
    const userEmail = getCurrentUserEmail();
    const userInfo = getUserInfo(userEmail);
    
    if (!userInfo) {
      return errorResponse('User not authenticated');
    }
    
    const sheet = getSheet(CONFIG.COMMUNICATION_SHEET);
    let allData = sheetToObjects(sheet);
    
    // Filter active posts only (top-level)
    let posts = allData.filter(item => 
      item.Type === 'post' && 
      item.Status === 'active' &&
      item['Parent ID'] === ''
    );
    
    // Sort by creation date descending
    posts.sort((a, b) => new Date(b['Created At']) - new Date(a['Created At']));
    
    // Pagination
    const page = filters.page || 1;
    const pageSize = filters.pageSize || 20;
    const startIndex = (page - 1) * pageSize;
    const endIndex = startIndex + pageSize;
    
    const paginatedPosts = posts.slice(startIndex, endIndex);
    
    // Enrich posts with comments and metadata
    const enrichedPosts = paginatedPosts.map(post => {
      // Get comments for this post
      const comments = allData.filter(item => 
        item.Type === 'comment' && 
        item['Parent ID'] === post['Post ID'] &&
        item.Status === 'active'
      ).sort((a, b) => new Date(a['Created At']) - new Date(b['Created At']));
      
      // Parse likes
      let likes = [];
      try {
        likes = JSON.parse(post.Likes || '[]');
      } catch (e) {
        likes = [];
      }
      
      // Parse attachments
      let attachments = [];
      try {
        attachments = JSON.parse(post.Attachments || '[]');
      } catch (e) {
        attachments = [];
      }
      
      return {
        postId: post['Post ID'],
        authorEmail: post['Author Email'],
        authorName: post['Author Name'],
        content: post.Content,
        attachments: attachments,
        likes: likes,
        likeCount: likes.length,
        isLikedByCurrentUser: likes.includes(userEmail),
        commentCount: comments.length,
        comments: comments.map(comment => ({
          commentId: comment['Post ID'],
          authorEmail: comment['Author Email'],
          authorName: comment['Author Name'],
          content: comment.Content,
          createdAt: comment['Created At'],
          relativeTime: getRelativeTime(comment['Created At']),
          canEdit: comment['Author Email'] === userEmail,
          canDelete: comment['Author Email'] === userEmail || isHRManager()
        })),
        createdAt: post['Created At'],
        updatedAt: post['Updated At'],
        relativeTime: getRelativeTime(post['Created At']),
        canEdit: post['Author Email'] === userEmail,
        canDelete: post['Author Email'] === userEmail || isHRManager()
      };
    });
    
    return successResponse({
      posts: enrichedPosts,
      total: posts.length,
      page: page,
      pageSize: pageSize,
      totalPages: Math.ceil(posts.length / pageSize)
    });
    
  } catch (error) {
    logError(error, 'getPosts');
    return errorResponse('Failed to retrieve posts', error.message);
  }
}

/**
 * Update post
 */
function updatePost(postId, updateData) {
  try {
    const userEmail = getCurrentUserEmail();
    const sheet = getSheet(CONFIG.COMMUNICATION_SHEET);
    const idCol = getColumnIndex(sheet, 'Post ID');
    
    const post = getRowById(sheet, idCol, postId);
    
    if (!post || post.Status !== 'active') {
      return errorResponse('Post not found or inactive');
    }
    
    // Check if user can edit
    if (post['Author Email'] !== userEmail) {
      return errorResponse('You can only edit your own posts');
    }
    
    // Update content
    const data = {
      'Content': sanitizeInput(updateData.content),
      'Updated At': new Date()
    };
    
    updateRowById(sheet, idCol, postId, data);
    
    return successResponse(null, 'Post updated successfully');
    
  } catch (error) {
    logError(error, 'updatePost');
    return errorResponse('Failed to update post', error.message);
  }
}

/**
 * Delete post (soft delete with audit trail)
 */
function deletePost(postId) {
  try {
    const userEmail = getCurrentUserEmail();
    const sheet = getSheet(CONFIG.COMMUNICATION_SHEET);
    const idCol = getColumnIndex(sheet, 'Post ID');
    
    const post = getRowById(sheet, idCol, postId);
    
    if (!post) {
      return errorResponse('Post not found');
    }
    
    // Check if user can delete
    if (post['Author Email'] !== userEmail && !isHRManager()) {
      return errorResponse('Insufficient permissions to delete this post');
    }
    
    // Soft delete
    const data = {
      'Status': 'deleted',
      'Deleted At': new Date(),
      'Deleted By': userEmail
    };
    
    updateRowById(sheet, idCol, postId, data);
    
    // Log audit
    logAudit(
      userEmail,
      CONFIG.AUDIT_ACTIONS.DELETE_POST,
      'Communication Post',
      postId,
      `Deleted post by ${post['Author Name']}`
    );
    
    return successResponse(null, 'Post deleted successfully');
    
  } catch (error) {
    logError(error, 'deletePost');
    return errorResponse('Failed to delete post', error.message);
  }
}

/**
 * Toggle like on post
 */
function toggleLike(postId) {
  try {
    const userEmail = getCurrentUserEmail();
    const userInfo = getUserInfo(userEmail);
    
    if (!userInfo) {
      return errorResponse('User not authenticated');
    }
    
    const sheet = getSheet(CONFIG.COMMUNICATION_SHEET);
    const idCol = getColumnIndex(sheet, 'Post ID');
    
    const post = getRowById(sheet, idCol, postId);
    
    if (!post || post.Status !== 'active') {
      return errorResponse('Post not found or inactive');
    }
    
    // Parse current likes
    let likes = [];
    try {
      likes = JSON.parse(post.Likes || '[]');
    } catch (e) {
      likes = [];
    }
    
    // Toggle like
    const index = likes.indexOf(userEmail);
    let action = '';
    
    if (index > -1) {
      // Unlike
      likes.splice(index, 1);
      action = 'unliked';
    } else {
      // Like
      likes.push(userEmail);
      action = 'liked';
    }
    
    // Update
    const data = {
      'Likes': JSON.stringify(likes)
    };
    
    updateRowById(sheet, idCol, postId, data);
    
    return successResponse({
      action: action,
      likeCount: likes.length
    }, `Post ${action} successfully`);
    
  } catch (error) {
    logError(error, 'toggleLike');
    return errorResponse('Failed to toggle like', error.message);
  }
}
