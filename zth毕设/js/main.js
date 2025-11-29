$(document).ready(function() {

    // --- 模拟用户登录状态（从localStorage读取）---
    const userId = 'test_user_123'; // 模拟用户ID（真实项目从登录态获取）
    let isUserLoggedIn = localStorage.getItem(`user_login_${userId}`) === '1' ? 1 : 0;
    let targetVideoUrl = null; // 存储目标视频URL的局部变量

    // --- 通用表单验证 ---
    $('#loginForm').on('submit', function(e) {
        e.preventDefault();
        var username = $('#loginUsername').val().trim();
        var password = $('#loginPassword').val().trim();

        if (!username || !password) {
            alert('请输入用户名和密码！');
            return false;
        }

        // 模拟登录成功，保存用户信息
        const userInfo = {
            name: username,
            avatar: "default-avatar.jpg",
            bio: "这家伙很懒，什么都没留下",
            stats: { videos: 12, followers: 356, likes: 1240 }
        };
        localStorage.setItem(`user_info_${userId}`, JSON.stringify(userInfo));

        alert('登录成功！即将为您跳转到视频页面。');
        isUserLoggedIn = 1;
        localStorage.setItem(`user_login_${userId}`, '1'); // 持久化登录状态
        $('#loginModal').modal('hide');

        // 更新个人资料显示
        updateUserProfileDisplay();

        if (targetVideoUrl) {
            setTimeout(() => {
                window.location.href = targetVideoUrl;
                targetVideoUrl = null;
            }, 1000);
        }
    });

    $('#registerForm').on('submit', function(e) {
        e.preventDefault();
        var username = $('#registerUsername').val().trim();
        var phone = $('#registerPhone').val().trim();
        var password = $('#registerPassword').val().trim();
        var confirmPassword = $('#registerConfirmPassword').val().trim();

        if (!username || !phone || !password || !confirmPassword) {
            alert('请填写完整所有必填项！');
            return false;
        }
        if (password.length < 6) {
            alert('密码长度不能少于6位！');
            return false;
        }
        if (password !== confirmPassword) {
            alert('两次输入的密码不一致！');
            return false;
        }

        // 保存注册信息到localStorage
        localStorage.setItem(`user_credential_${username}`, JSON.stringify({
            username,
            phone,
            password // 真实项目需加密存储，这里仅模拟
        }));

        alert('注册成功！请登录。');
        $('#registerModal').modal('hide');
        $('#loginModal').modal('show');
    });

    $('#profileForm').on('submit', function(e) {
        e.preventDefault();
        alert('资料保存成功！');
        // 更新个人资料显示
        updateUserProfileDisplay();
    });

    $('#settingsForm').on('submit', function(e) {
        e.preventDefault();
        var oldPwd = $('#oldPassword').val();
        var newPwd = $('#newPassword').val();
        var confirmPwd = $('#confirmPassword').val();

        if (!oldPwd || !newPwd || !confirmPwd) {
            alert('请填写完整所有字段！');
            return false;
        }
        if (newPwd.length < 6) {
            alert('新密码长度不能少于6位！');
            return false;
        }
        if (newPwd !== confirmPwd) {
            alert('两次输入的新密码不一致！');
            return false;
        }
        alert('密码修改成功！请重新登录。');
        isUserLoggedIn = 0;
        localStorage.setItem(`user_login_${userId}`, '0'); // 更新登录状态
        // 更新个人资料显示
        updateUserProfileDisplay();
    });

    // --- 个人中心标签页切换 ---
    $('.menu-item').on('click', function(e) {
        e.preventDefault();
        var tabId = $(this).data('tab');
        $('.menu-item').removeClass('active');
        $(this).addClass('active');
        $('.tab-content').removeClass('active');
        $('#profile-' + tabId).addClass('active');
    });

    // --- 视频播放器初始化 (Video.js) ---
    if (typeof videojs !== 'undefined' && $('#my-video').length) {
        var player = videojs('my-video', {
            controls: true,
            autoplay: false,
            preload: 'auto',
            responsive: true,
            fluid: true,
            playbackRates: [0.5, 1, 1.25, 1.5, 2],
            controlBar: {
                volumePanel: { inline: false }
            }
        });

        player.on('play', function() {
            console.log('视频开始播放');
        });

        // 响应式调整播放器大小
        $(window).on('resize', function() {
            player.resize();
        });
    }

    // --- 首页分类导航切换 ---
    $('.category-item').on('click', function(e) {
        e.preventDefault();
        $('.category-item').removeClass('active');
        $(this).addClass('active');
        var categoryName = $(this).text();
        console.log('切换到分类: ' + categoryName);
    });

    // --- 核心：从localStorage读取点赞记录 ---
    function getLikeRecords() {
        const records = localStorage.getItem(`user_likes_${userId}`);
        return record ? JSON.parse(record) : {};
    }

    // --- 核心：保存点赞记录到localStorage ---
    function saveLikeRecord(videoId, isLiked, count) {
        const records = getLikeRecords();
        records[videoId] = { isLiked, count };
        localStorage.setItem(`user_likes_${userId}`, JSON.stringify(records));
    }

    // --- 点赞按钮交互（带持久化）---
    $(document).on('click', '.like-btn', function(e) {
        e.stopPropagation();
        var $btn = $(this);
        var $icon = $btn.find('i');
        var $likeCount = $btn.find('.like-count');
        var $countText = $btn.find('.count');
        var videoId = $btn.data('video-id');

        if (!videoId) {
            alert('缺少视频ID，请检查按钮属性！');
            return;
        }

        // 读取本地保存的点赞状态和数量
        const likeRecords = getLikeRecords();
        const record = likeRecords[videoId] || {
            isLiked: false,
            count: parseInt($likeCount.data('count') || 0)
        };

        let currentCount = record.count;
        let isLiked = record.isLiked;

        if (isLiked) {
            // 取消点赞
            $icon.removeClass('fas').addClass('far');
            $btn.removeClass('btn-outline-danger').addClass('btn-outline-primary');
            currentCount--;
            isLiked = false;
        } else {
            // 点赞
            $icon.removeClass('far').addClass('fas');
            $btn.removeClass('btn-outline-primary').addClass('btn-outline-danger');
            currentCount++;
            isLiked = true;
        }

        // 更新页面显示和本地存储
        $likeCount.data('count', currentCount);
        $countText.text(formatNumber(currentCount));
        saveLikeRecord(videoId, isLiked, currentCount);
    });

    // --- 举报按钮交互 ---
    $(document).on('click', '.report-btn', function(e) {
        e.stopPropagation(); // 防止触发视频卡片跳转
        var $btn = $(this);
        var videoId = $btn.data('video-id'); // 关联视频ID

        if (!videoId) {
            alert('缺少视频ID！');
            return;
        }

        // 弹出举报原因选择框
        const reason = prompt('请输入举报原因（如：违规内容/侵权/垃圾广告等）：');
        if (reason && reason.trim() !== '') {
            // 模拟举报提交
            alert(`举报成功！我们会尽快审核视频（ID：${videoId}），举报原因：${reason}`);
        } else if (reason !== null) { // 排除点击取消的情况
            alert('举报原因不能为空！');
        }
    });

    // --- 数字格式化工具函数 ---
    function formatNumber(num) {
        if (num >= 100000000) {
            return (num / 100000000).toFixed(1) + '亿';
        }
        if (num >= 10000) {
            return (num / 10000).toFixed(1) + '万';
        }
        return num.toString();
    }

    // --- 页面加载时初始化点赞状态和数量（从本地读取）---
    $('.like-btn').each(function() {
        var $btn = $(this);
        var $icon = $btn.find('i');
        var $likeCount = $btn.find('.like-count');
        var $countText = $btn.find('.count');
        var videoId = $btn.data('video-id');

        if (!videoId) return;

        // 读取本地记录
        const likeRecords = getLikeRecords();
        const record = likeRecords[videoId] || {
            isLiked: false,
            count: parseInt($likeCount.data('count') || 0)
        };

        // 恢复点赞状态
        if (record.isLiked) {
            $icon.removeClass('far').addClass('fas');
            $btn.removeClass('btn-outline-primary').addClass('btn-outline-danger');
        } else {
            $icon.removeClass('fas').addClass('far');
            $btn.removeClass('btn-outline-danger').addClass('btn-outline-primary');
        }

        // 恢复点赞数
        $likeCount.data('count', record.count);
        $countText.text(formatNumber(record.count));
    });

    // --- 视频卡片点击跳转（检查登录状态）---
    $('.video-card').on('click', function(e) {
        e.preventDefault();
        const url = $(this).attr('href');

        if (isUserLoggedIn) {
            window.location.href = url;
        } else {
            targetVideoUrl = url;
            $('#loginModal').modal('show');
        }
    });

    // --- 更新用户个人资料显示 ---
    function updateUserProfileDisplay() {
        if (isUserLoggedIn) {
            // 登录状态显示用户资料
            $('.user-profile-card').show();
            // 从localStorage获取用户信息并更新显示
            const userInfo = JSON.parse(localStorage.getItem(`user_info_${userId}`)) || {
                name: "用户名称",
                avatar: "default-avatar.jpg",
                bio: "这家伙很懒，什么都没留下",
                stats: { videos: 12, followers: 356, likes: 1240 }
            };

            $('.profile-avatar-large').attr('src', userInfo.avatar);
            $('.profile-name').text(userInfo.name);
            $('.profile-bio').text(userInfo.bio);
            $('.stat-videos').text(userInfo.stats.videos);
            $('.stat-followers').text(formatNumber(userInfo.stats.followers));
            $('.stat-likes').text(formatNumber(userInfo.stats.likes));
        } else {
            // 未登录状态隐藏或显示登录提示
            $('.user-profile-card').html(`
                <div class="text-center">
                    <p>请登录查看个人资料</p>
                    <button class="btn btn-primary" data-bs-toggle="modal" data-bs-target="#loginModal">登录</button>
                </div>
            `);
        }
    }

    // 窗口大小变化时调整布局
    $(window).on('resize', function() {
        adjustLayoutForScreenSize();
    });

    // 根据屏幕尺寸调整布局
    function adjustLayoutForScreenSize() {
        const windowWidth = $(window).width();

        // 示例：在小屏幕上调整视频卡片布局
        if (windowWidth < 576) {
            $('.video-grid').css('gap', '15px');
        } else {
            $('.video-grid').css('gap', '20px');
        }
    }

    // 页面加载时初始化
    if ($('.user-profile-card').length) {
        updateUserProfileDisplay();
    }

    // 初始调整布局
    adjustLayoutForScreenSize();

});